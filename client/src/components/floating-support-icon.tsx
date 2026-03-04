import { useQuery } from "@tanstack/react-query"
import { SupportSettings } from "@shared/schema"

export function FloatingSupportIcon() {
  const { data: settingsData } = useQuery<{ settings: SupportSettings | null }>({
    queryKey: ["/api/support-settings"],
    refetchInterval: 60000, // Refetch every minute
  })

  const settings = settingsData?.settings

  if (!settings) {
    return null
  }

  const handleClick = () => {
    const username = settings.telegramUsername.startsWith('@') 
      ? settings.telegramUsername.substring(1) 
      : settings.telegramUsername
    
    const telegramUrl = `https://t.me/${username}`
    window.open(telegramUrl, '_blank')
  }

  return (
    <button
      onClick={handleClick}
      className="fixed bottom-20 right-4 z-40 w-14 h-14 rounded-full bg-[#0088CC] text-white shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 flex items-center justify-center"
      title="Contact Support"
      aria-label="Contact Support"
    >
      <svg 
        className="w-8 h-8" 
        fill="currentColor" 
        viewBox="0 0 24 24"
      >
        <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.65 3 4.19 3 13.07 10.93 21 19.81 21c.54 0 1.19-.65 1.19-1.19v-3.76c0-.54-.45-.99-.99-.99z"/>
      </svg>
    </button>
  )
}
