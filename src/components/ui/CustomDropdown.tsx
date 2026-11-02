import React, { useState, useRef, useEffect } from "react"

export interface DropdownOption {
  value: string
  label: string
  sublabel?: string
}

interface CustomDropdownProps {
  options: (string | DropdownOption)[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  name?: string
  required?: boolean
  disabled?: boolean
  id?: string
}

export const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  value,
  onChange,
  placeholder = "Pilih opsi",
  name,
  required = false,
  disabled = false,
  id,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Normalize options to object shape
  const normalizedOptions: DropdownOption[] = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt,
  )

  const selectedOption = normalizedOptions.find((opt) => opt.value === value)

  // Close when clicking outside
  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [isOpen])

  // Handle escape key
  useEffect(() => {
    if (!isOpen) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <div
      className={`custom-dropdown-container ${isOpen ? "open" : ""} ${
        disabled ? "disabled" : ""
      }`}
      ref={dropdownRef}
    >
      {/* Hidden input for HTML form compliance and required validation */}
      <input
        type="text"
        name={name}
        value={value}
        onChange={() => {}}
        required={required}
        readOnly
        tabIndex={-1}
        aria-hidden="true"
        className="custom-dropdown-hidden-input"
        onInvalid={(e) => {
          e.preventDefault()
          dropdownRef.current
            ?.querySelector<HTMLButtonElement>(".custom-dropdown-trigger")
            ?.focus()
          setIsOpen(true)
        }}
      />

      {/* Trigger Button */}
      <button
        type="button"
        id={id}
        className={`custom-dropdown-trigger ${!value ? "is-placeholder" : ""}`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          if (!disabled) setIsOpen((prev) => !prev)
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault()
            if (!disabled) setIsOpen((prev) => !prev)
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
      >
        <span className="custom-dropdown-label">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span className={`custom-dropdown-arrow ${isOpen ? "rotated" : ""}`}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {/* Popover Menu Options */}
      {isOpen && (
        <div className="custom-dropdown-popover" role="listbox">
          <div className="custom-dropdown-list">
            {normalizedOptions.map((opt) => {
              const isSelected = opt.value === value
              return (
                <div
                  key={opt.value}
                  className={`custom-dropdown-item ${
                    isSelected ? "selected" : ""
                  }`}
                  role="option"
                  aria-selected={isSelected}
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    onChange(opt.value)
                    setIsOpen(false)
                  }}
                >
                  <div className="custom-dropdown-item-text">
                    <span className="item-label">{opt.label}</span>
                    {opt.sublabel && (
                      <small className="item-sublabel">{opt.sublabel}</small>
                    )}
                  </div>
                  {isSelected && (
                    <span className="item-check">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomDropdown
