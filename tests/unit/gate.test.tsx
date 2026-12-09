import { act, fireEvent, render, screen } from "@testing-library/react";
import HeroSection from "@/components/HeroSection";

describe("entry gate", () => {
  it("starts on the gate with a plain, icon-free, title-case Enter button", () => {
    const { container } = render(<HeroSection />);
    expect(container.querySelector(".viewport")).toHaveAttribute("data-phase", "gate");
    const enter = screen.getByRole("button", { name: "Enter" });
    expect(enter.textContent).toBe("Enter");
    expect(enter.querySelector("svg, img")).toBeNull();
  });

  it("shows no helper label until something is heard", () => {
    render(<HeroSection />);
    expect(screen.queryByText(/tap orb|listening|say/i)).toBeNull();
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

  it("tapping the orb without speech support says so instead of failing silently", async () => {
    render(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: /microphone/i }));
    expect(await screen.findByText("Voice is not supported here")).toBeInTheDocument();
  });
});
