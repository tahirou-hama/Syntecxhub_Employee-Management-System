import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import useModalAccessibility from "../useModalAccessibility";

function ModalHarness({ submitting = false, onClose = vi.fn() }) {
  const [open, setOpen] = useState(true);

  const handleClose = () => {
    onClose();
    setOpen(false);
  };

  const dialogRef = useModalAccessibility(handleClose, submitting);

  return (
    <>
      <button type="button">Open modal</button>

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Test modal"
          tabIndex={-1}
        >
          <form>
            <input aria-label="First field" />
            <button type="button">Last action</button>
          </form>
        </div>
      )}
    </>
  );
}

describe("useModalAccessibility", () => {
  it("focuses the first form field when the modal opens", async () => {
    render(<ModalHarness />);

    await waitFor(() => {
      expect(screen.getByLabelText("First field")).toHaveFocus();
    });
  });

  it("closes the modal when Escape is pressed", () => {
    const onClose = vi.fn();

    render(<ModalHarness onClose={onClose} />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("does not close the modal while submitting", () => {
    const onClose = vi.fn();

    render(<ModalHarness onClose={onClose} submitting />);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("moves focus to the first element when Tab is pressed at the last element", async () => {
    const user = userEvent.setup();

    render(<ModalHarness />);

    const firstField = screen.getByLabelText("First field");
    const lastAction = screen.getByRole("button", {
      name: "Last action",
    });

    lastAction.focus();

    await user.tab();

    expect(firstField).toHaveFocus();
  });

  it("moves focus to the last element when Shift+Tab is pressed at the first element", async () => {
    const user = userEvent.setup();

    render(<ModalHarness />);

    const firstField = screen.getByLabelText("First field");
    const lastAction = screen.getByRole("button", {
      name: "Last action",
    });

    firstField.focus();

    await user.tab({ shift: true });

    expect(lastAction).toHaveFocus();
  });

  it("restores focus to the previously focused element when the modal closes", () => {
    const opener = document.createElement("button");
    document.body.appendChild(opener);
    opener.focus();

    const { unmount } = render(<ModalHarness />);

    unmount();

    expect(opener).toHaveFocus();
    opener.remove();
  });
});
