import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * VillageMultiSelect
 * Props:
 *  - options: [{ id: string, name: string }]
 *  - value:   string[]               (selected ids)
 *  - onChange(next: string[])        (callback when selection changes)
 *  - placeholder?: string
 */
export default function VillageMultiSelect({
  options = [],
  value = [],
  onChange,
  placeholder = "Select villages…",
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  const selectAllRef = useRef(null);

  const allSelected = value.length === options.length && options.length > 0;
  const someSelected = value.length > 0 && !allSelected;

  // set indeterminate state for "Select All" checkbox
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someSelected;
    }
  }, [someSelected]);

  // click-outside and Escape to close
  useEffect(() => {
    const onDocClick = (e) => {
      if (!open) return;
      if (
        panelRef.current?.contains(e.target) ||
        buttonRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onEsc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const summary = useMemo(() => {
    if (value.length === 0) return placeholder;
    if (value.length <= 2) {
      const names = options
        .filter((o) => value.includes(o.id))
        .map((o) => o.name)
        .join(", ");
      return names;
    }
    return `${value.length} selected`;
  }, [value, options, placeholder]);

  const toggleAll = () => {
    if (allSelected) {
      onChange([]);
    } else {
      onChange(options.map((o) => o.id));
    }
  };

  const toggleOne = (id) => {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        ref={buttonRef}
        onClick={() => setOpen((s) => !s)}
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-left outline-none focus:ring-2 focus:ring-indigo-100"
      >
        <div className="flex items-center justify-between">
          <span className={value.length ? "text-gray-900" : "text-gray-500"}>
            {summary}
          </span>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-gray-500"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.29a.75.75 0 01-.02-1.08z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      </button>

      {open && (
        <div
          ref={panelRef}
          className="absolute z-20 mt-1 w-full rounded-md border bg-white shadow-lg"
        >
          {/* Select All */}
          <div className="border-b px-3 py-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                ref={selectAllRef}
                type="checkbox"
                checked={allSelected}
                onChange={toggleAll}
                className="h-4 w-4"
              />
              <span className="font-medium">Select All</span>
            </label>
          </div>

          {/* Options */}
          <ul className="max-h-56 overflow-auto py-1">
            {options.map((o) => (
              <li key={o.id}>
                <label className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-gray-50">
                  <input
                    type="checkbox"
                    className="h-4 w-4"
                    checked={value.includes(o.id)}
                    onChange={() => toggleOne(o.id)}
                  />
                  <span>{o.name}</span>
                </label>
              </li>
            ))}
            {options.length === 0 && (
              <li className="px-3 py-2 text-sm text-gray-500">No options</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
