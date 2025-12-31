import { useState, useRef, useEffect } from 'react'
import { SYSTEM_PROMPT_PRESETS } from '../../types'

interface SystemPromptEditorProps {
  systemPrompt: string
  onSystemPromptChange: (prompt: string) => void
  disabled?: boolean
}

export function SystemPromptEditor({
  systemPrompt,
  onSystemPromptChange,
  disabled,
}: SystemPromptEditorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [localPrompt, setLocalPrompt] = useState(systemPrompt)
  const panelRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    setLocalPrompt(systemPrompt)
  }, [systemPrompt])

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handleSave = () => {
    onSystemPromptChange(localPrompt)
    setIsOpen(false)
  }

  const handlePresetSelect = (preset: string) => {
    setLocalPrompt(preset)
    if (textareaRef.current) {
      textareaRef.current.focus()
    }
  }

  const truncatedPrompt = systemPrompt.length > 30
    ? systemPrompt.substring(0, 30) + '...'
    : systemPrompt

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`flex items-center gap-2 px-3 py-2 text-sm bg-black border border-[#1F1F1F] rounded-lg hover:border-[#333] transition-colors ${
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        }`}
        title={systemPrompt}
      >
        <svg className="w-4 h-4 text-[#6B6B6B]" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span className="text-[#A1A1A1] max-w-[150px] truncate">
          {truncatedPrompt || 'System Prompt'}
        </span>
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
        <div className="absolute top-full left-0 mt-1 w-96 bg-black border border-[#1F1F1F] rounded-lg shadow-xl z-50">
          <div className="p-4">
            <h3 className="font-semibold text-white mb-1">System Prompt</h3>
            <p className="text-xs text-[#6B6B6B] mb-4">
              Sets the behavior and personality of the AI.
            </p>

            {/* Presets */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-[#A1A1A1] mb-2">
                Quick Presets
              </label>
              <div className="flex flex-wrap gap-1.5">
                {SYSTEM_PROMPT_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => handlePresetSelect(preset.prompt)}
                    className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                      localPrompt === preset.prompt
                        ? 'bg-white text-black'
                        : 'bg-[#111111] text-[#A1A1A1] hover:bg-[#1F1F1F] hover:text-white'
                    }`}
                  >
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Textarea */}
            <div className="mb-4">
              <label className="block text-xs font-medium text-[#A1A1A1] mb-2">
                Custom Prompt
              </label>
              <textarea
                ref={textareaRef}
                value={localPrompt}
                onChange={(e) => setLocalPrompt(e.target.value)}
                placeholder="Enter a custom system prompt..."
                rows={4}
                className="w-full px-3 py-2 text-sm font-mono bg-black border border-[#1F1F1F] rounded-lg text-white placeholder-[#6B6B6B] focus:outline-none focus:border-white resize-none transition-colors"
              />
              <div className="text-xs text-[#6B6B6B] mt-1 text-right">
                {localPrompt.length} characters
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setLocalPrompt(systemPrompt)
                  setIsOpen(false)
                }}
                className="px-3 py-1.5 text-sm text-[#A1A1A1] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-1.5 text-sm text-black bg-white rounded-md hover:bg-[#E5E5E5] transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
