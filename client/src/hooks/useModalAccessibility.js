import { useEffect, useRef } from "react";

function useModalAccessibility(onClose, submitting) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const submittingRef = useRef(submitting);

  // Keep the latest callback and submitting state without updating refs
  // during rendering.
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    submittingRef.current = submitting;
  }, [submitting]);

  // Set up focus management once when the modal mounts.
  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return undefined;

    const previouslyFocusedElement = document.activeElement;

    const getFocusableElements = () =>
      Array.from(
        dialog.querySelectorAll(
          [
            "a[href]",
            "button:not([disabled])",
            "input:not([disabled])",
            "select:not([disabled])",
            "textarea:not([disabled])",
            '[tabindex]:not([tabindex="-1"])',
          ].join(","),
        ),
      );

    const focusableElements = getFocusableElements();

    // Prefer the first form field instead of the close button.
    const firstFormField = dialog.querySelector(
      [
        "form input:not([disabled])",
        "form select:not([disabled])",
        "form textarea:not([disabled])",
      ].join(","),
    );

    (firstFormField || focusableElements[0] || dialog).focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        if (!submittingRef.current) {
          onCloseRef.current();
        }
        return;
      }

      if (event.key !== "Tab") return;

      const elements = getFocusableElements();

      if (elements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const firstElement = elements[0];
      const lastElement = elements[elements.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === firstElement ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === lastElement ||
          !dialog.contains(document.activeElement))
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      if (previouslyFocusedElement?.isConnected) {
        previouslyFocusedElement.focus();
      }
    };
  }, []);

  return dialogRef;
}

export default useModalAccessibility;