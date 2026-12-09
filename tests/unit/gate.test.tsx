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

  it("places Enter directly below the orb with no voice prompt or mic button", () => {
    const { container } = render(<HeroSection />);
    expect(screen.queryByText(/tap orb for voice/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /microphone/i })).toBeNull();
    expect(container.querySelector(".gate > .pv-orb + .gate__enter")).not.toBeNull();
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
});
