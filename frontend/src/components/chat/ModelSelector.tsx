import { useState, useRef, useEffect } from 'react'
import { AVAILABLE_MODELS, ModelType } from '../../types'

interface ModelSelectorProps {
  selectedModel: ModelType
  onModelChange: (model: ModelType) => void
  disabled?: boolean
}

export function ModelSelector({ selectedModel, onModelChange, disabled }: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const selectedOption = AVAILABLE_MODELS.find((m) => m.id === selectedModel)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-2 text-sm bg-black border border-[#1F1F1F] rounded-lg hover:border-[#333] transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
      >
        <span className="text-white">{selectedOption?.name}</span>
        <svg
          className={`w-4 h-4 text-[#6B6B6B] transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-black border border-[#1F1F1F] rounded-lg shadow-xl z-50">
          <div className="p-1">
            {AVAILABLE_MODELS.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onModelChange(model.id)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                  model.id === selectedModel
                    ? 'bg-[#111111] text-white'
                    : 'text-[#A1A1A1] hover:bg-[#111111] hover:text-white'
                }`}
              >
                <div className="font-medium text-sm">{model.name}</div>
                <div className="text-xs text-[#6B6B6B]">{model.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
