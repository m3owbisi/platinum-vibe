import { act, fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/HeroSection";

describe("entry gate", () => {
  it("starts on the gate with a plain, icon-free, title-case Enter button", () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "gate");
    const enter = screen.getByRole("button", { name: "Enter" });
    expect(enter.textContent).toBe("Enter");
    expect(enter.closest(".pv-glass-enter")?.querySelector("svg, img")).toBeNull();
    expect(enter.closest(".glass-surface")).not.toBeNull();
  });

  it("shows the voice prompt first, and the Enter button sits bottom centre", () => {
    const { container } = render(<HeroSection />);
    expect(screen.getByText(/tap orb for voice/i)).toHaveTextContent("Tap orb for voice \u00b7 Say \u201cEnter\u201d");
    expect(container.querySelector(".gate__enter")).not.toBeNull();
  });

  it("clicking Enter asks for fullscreen, leaves the gate, then reaches home", () => {
    vi.useFakeTimers();
    const fs = vi.fn(() => Promise.resolve());
    document.documentElement.requestFullscreen = fs;
    const { container } = render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: "Enter" }));
    expect(fs).toHaveBeenCalledTimes(1);
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "splash");
    expect(screen.queryByRole("button", { name: "Enter" })).toBeNull();
    act(() => { vi.advanceTimersByTime(1500); });
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "home");
    vi.useRealTimers();
  });

  it("a spoken Enter plays the button animation, then starts the tour", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    class FakeRec { static last?: FakeRec; constructor() { FakeRec.last = this; } continuous = false; interimResults = false; lang = ""; onresult: (e: unknown) => void = () => {}; onerror = null; onend = null; start() {} abort() {} }
    Object.assign(window, { SpeechRecognition: FakeRec });
    Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: () => Promise.resolve({ getTracks: () => [] }) } });
    const { container } = render(<HeroSection />);
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: /microphone/i })); });
    act(() => { FakeRec.last?.onresult({ resultIndex: 0, results: [[{ transcript: "enter" }]] }); });
    expect(container.querySelector(".pv-glass-enter")).toHaveAttribute("data-active", "true");
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "gate");
    act(() => { vi.advanceTimersByTime(1200); });
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "splash");
    delete (window as { SpeechRecognition?: unknown }).SpeechRecognition;
    vi.useRealTimers();
  });

  it("tapping the orb without speech support says so instead of failing silently", async () => {
    render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: /microphone/i }));
    expect(await screen.findByText("Voice is not supported here")).toBeInTheDocument();
  });
});
