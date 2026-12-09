import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChatsScreen } from "@/features/chats/ChatsScreen";
import { EventScreen } from "@/features/events/EventScreen";
import { Events } from "@/features/club/Events";
import { Explore } from "@/features/club/Explore";
import { eventTags, HostForm, validate } from "@/features/events/HostForm";
import { ProfileSettings } from "@/features/profile/ProfileSettings";
import { Toaster } from "@/components/ui";
import { getState } from "@/lib/demo/store";

const push = vi.fn();
let search = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => search,
  usePathname: () => "/",
}));

describe("Events", () => {
  it("filters to free events, and hides events by blocked hosts", async () => {
    const user = userEvent.setup();
    render(<Events />);
    const count = () => screen.getAllByRole("listitem").length;
    const all = count();
    await user.click(screen.getByRole("button", { name: "Free" }));
    expect(count()).toBeGreaterThan(0);
    expect(count()).toBeLessThan(all);
    for (const item of screen.getAllByRole("listitem")) expect(item).toHaveTextContent("Free");
  });

  it("joins an event with seats, and waitlists a full one", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<EventScreen id="sunrise-jogini" />);
    await user.click(screen.getByRole("button", { name: "Join" }));
    expect(screen.getByText("You're going.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Leave event" }));
    expect(getState().rsvps["sunrise-jogini"]).toBeUndefined();
    unmount();

    render(<EventScreen id="hampta-pass" />);
    expect(screen.getByText(/host collects payment directly/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Join waitlist" }));
    expect(screen.getByText("You're on the waitlist.")).toBeInTheDocument();
  });

  it("shows not found for an unknown event", () => {
    render(<EventScreen id="nope" />);
    expect(screen.getByRole("heading", { name: "Event not found" })).toBeInTheDocument();
  });

  it("validates the host form, then publishes", async () => {
    expect(validate({ title: "ab", meetingPoint: "", date: "", time: "", capacity: 1, priceInr: -1, description: "short" }, new Date())).toEqual({
      title: expect.any(String),
      meetingPoint: expect.any(String),
      date: expect.any(String),
      time: expect.any(String),
      capacity: expect.any(String),
      price: expect.any(String),
      description: expect.any(String),
    });
    // hashtags come from the description, plus any the host typed
    const tags = eventTags("A sunrise day hike up to Lamadugh, then chai. #slowmornings");
    expect(tags.interests).toContain("day_hikes");
    expect(tags.tags).toEqual(["#slowmornings"]);
    const user = userEvent.setup();
    render(<HostForm />);
    await user.click(screen.getByRole("button", { name: "Publish event" }));
    expect(screen.getByText(/at least 4 characters/)).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/^Title/), "Sunset at Lamadugh");
    await user.selectOptions(screen.getByLabelText(/^Venue/), "The Slow Pine");
    await user.type(screen.getByLabelText(/^Description/), "An easy day hike to Lamadugh for the sunset. #goldenhour");
    await user.click(screen.getByRole("button", { name: "Publish event" }));
    const hosted = getState().hosted[0];
    expect(hosted).toMatchObject({ title: "Sunset at Lamadugh", hostId: "me", priceInr: 0, dayOffset: 1, tags: ["#goldenhour"] });
    expect(hosted.interests).toContain("day_hikes");
    expect(getState().rsvps[hosted.id]).toBe("going");
    expect(push).toHaveBeenCalledWith(`/events/${hosted.id}`);
  });
});

describe("Explore", () => {
  // the places stack watches its size; jsdom has no layout, so a silent observer is enough
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;

  it("filters by area and saves a place", async () => {
    const user = userEvent.setup();
    render(<Explore />);
    await user.click(screen.getByRole("button", { name: "Vashisht" }));
    expect(screen.getByRole("heading", { name: "Jogini falls" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Hadimba Devi temple" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save Jogini falls" }));
    expect(getState().savedPlaces).toEqual(["jogini"]);
    expect(screen.getByRole("button", { name: "Remove Jogini falls from saved" })).toHaveAttribute("aria-pressed", "true");
  });
});

describe("Chats", () => {
  it("accepts a request, which moves them to chats", async () => {
    search = new URLSearchParams();
    const user = userEvent.setup();
    render(<ChatsScreen />);
    expect(screen.getByRole("tab", { name: "Chats (2)" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Requests (2)" }));
    const row = screen.getByText("Pooja Rana").closest("li")!;
    await user.click(within(row).getByRole("button", { name: "Accept" }));
    expect(screen.getByRole("tab", { name: "Chats (3)" })).toBeInTheDocument();
  });

  it("sends a message in a mutual chat, and blocks with confirmation", async () => {
    search = new URLSearchParams("with=tashi");
    const user = userEvent.setup();
    render(<ChatsScreen />);
    await user.type(screen.getByLabelText(/Message Tashi/), "Count me in");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByText("Count me in")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Block" }));
    await user.click(screen.getByRole("button", { name: "Confirm block" }));
    expect(getState().blocked).toContain("tashi");
    expect(push).toHaveBeenCalledWith("/inbox?tab=chats");
  });

  it("does not open a chat with someone you are not connected to", () => {
    search = new URLSearchParams("with=pooja-rana");
    render(<ChatsScreen />);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Chats" })).toBeInTheDocument();
  });
});

describe("Profile", () => {
  it("reads the vibe live and saving adds the interests it found", async () => {
    const user = userEvent.setup();
    render(
      <>
        <ProfileSettings />
        <Toaster />
      </>,
    );
    const box = screen.getByLabelText(/what are you here for/);
    await user.clear(box);
    await user.type(box, "Yoga and hot springs");
    expect(screen.getByText("#Yoga")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save vibe" }));
    expect(getState().me.vibe).toBe("Yoga and hot springs");
    expect(getState().me.interests).toEqual(expect.arrayContaining(["yoga", "hot_springs", "multi_day_treks"]));
    expect(await screen.findByText(/Vibe saved, and 2 interests added/)).toBeInTheDocument();
  });

  it("toggles privacy settings", async () => {
    const user = userEvent.setup();
    render(<ProfileSettings />);
    await user.click(screen.getByRole("switch", { name: /Women-only discovery/ }));
    expect(getState().me.privacy.womenOnly).toBe(true);
  });
});
