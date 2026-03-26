import { useState, useRef, useEffect, useCallback } from 'react';
import { useUserState } from './use-user-state';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isStreaming?: boolean;
}

export function useAiChat(lessonId?: number) {
  const { userId } = useUserState();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !lessonId || !userId) return;

    // Add user message
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    // Placeholder for assistant message that will stream
    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', isStreaming: true }]);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      const res = await fetch('/api/microlearn/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, question: content, userId }),
        signal: abortControllerRef.current.signal
      });

      if (!res.ok) throw new Error('Failed to fetch response');
      if (!res.body) throw new Error('No body returned');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunk = decoder.decode(value, { stream: true });
          // Parse SSE format
          const lines = chunk.split('\n');
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.done) {
                  setMessages(prev => prev.map(m => m.id === assistantMsgId ? { ...m, isStreaming: false } : m));
                  setIsTyping(false);
                } else if (data.content) {
                  setMessages(prev => prev.map(m => 
                    m.id === assistantMsgId 
                      ? { ...m, content: m.content + data.content } 
                      : m
                  ));
                }
              } catch (e) {
                // Ignore partial JSON parsing errors during stream chunks
              }
            }
          }
        }
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        setMessages(prev => prev.map(m => 
          m.id === assistantMsgId 
            ? { ...m, content: 'Sorry, I encountered an error connecting to my brain.', isStreaming: false } 
            : m
        ));
      }
      setIsTyping(false);
    }
  }, [lessonId, userId]);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return { messages, sendMessage, isTyping };
}
