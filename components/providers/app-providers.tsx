"use client"

import { ChatbotWidget } from "@/components/chatbot/chatbot-widget"
import { ToastProvider } from "@/components/ui/toast"

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ChatbotWidget />
    </ToastProvider>
  )
}
