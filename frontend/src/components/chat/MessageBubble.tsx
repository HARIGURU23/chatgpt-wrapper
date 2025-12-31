import type { Message } from '../../types'
import { MarkdownRenderer } from './MarkdownRenderer'

interface MessageBubbleProps {
  message: Message
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user'

  if (isUser) {
    return (
      <div className="flex gap-4 justify-end">
        <div className="max-w-[80%] bg-[#111111] text-white px-4 py-3 rounded-2xl rounded-br-sm">
          {message.image && (
            <img
              src={message.image}
              alt="Uploaded"
              className="max-w-full max-h-64 rounded-lg mb-2"
            />
          )}
          {message.content && (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          )}
        </div>
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center flex-shrink-0">
          <svg className="w-4 h-4 text-black" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-4">
      <div className="w-8 h-8 rounded-full border border-[#1F1F1F] flex items-center justify-center flex-shrink-0">
        <svg className="w-4 h-4 text-white/60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
        </svg>
      </div>
      <div className="flex-1 bg-[#0A0A0A] border border-[#1F1F1F] text-white px-4 py-3 rounded-2xl rounded-tl-sm">
        <MarkdownRenderer content={message.content} />
      </div>
    </div>
  )
}
