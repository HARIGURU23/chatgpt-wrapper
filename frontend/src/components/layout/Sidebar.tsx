import { useConversations, useDeleteConversation } from '../../hooks/useChat'
import type { ConversationListItem } from '../../types'

interface SidebarProps {
  selectedId: number | null
  onSelect: (id: number | null) => void
}

export function Sidebar({ selectedId, onSelect }: SidebarProps) {
  const { data: conversations, isLoading } = useConversations()
  const deleteMutation = useDeleteConversation()

  const handleNewChat = () => {
    onSelect(null)
  }

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    if (confirm('Delete this conversation?')) {
      deleteMutation.mutate(id, {
        onSuccess: () => {
          if (selectedId === id) {
            onSelect(null)
          }
        },
      })
    }
  }

  return (
    <aside className="w-64 bg-black border-r border-[#1F1F1F] flex flex-col">
      <div className="p-3">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-black font-medium rounded-lg hover:bg-[#E5E5E5] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          New Chat
        </button>
      </div>

      <div className="px-4 py-2">
        <span className="text-xs font-medium text-[#6B6B6B] uppercase tracking-wider">Recent Chats</span>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-5 h-5 border-2 border-[#1F1F1F] border-t-white rounded-full animate-spin" />
          </div>
        ) : conversations?.length === 0 ? (
          <div className="text-center py-8 text-[#6B6B6B] text-sm">
            No conversations yet
          </div>
        ) : (
          <ul className="space-y-1">
            {conversations?.map((conv: ConversationListItem) => (
              <li
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all ${
                  selectedId === conv.id
                    ? 'bg-[#111111] text-white border-l-2 border-white'
                    : 'text-[#A1A1A1] hover:bg-[#111111] hover:text-white border-l-2 border-transparent'
                }`}
              >
                <svg className="w-4 h-4 flex-shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
                <span className="flex-1 truncate text-sm">{conv.title}</span>
                <button
                  onClick={(e) => handleDelete(e, conv.id)}
                  className="opacity-0 group-hover:opacity-100 p-1 text-[#6B6B6B] hover:text-white rounded transition-all"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  )
}
