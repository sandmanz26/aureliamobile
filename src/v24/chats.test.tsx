// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import { AudioPlayerProvider } from '../audio/AudioPlayerContext'
import { ChatSessionProvider, useChatSession } from '../chat/ChatSessionContext'
import type { Message } from '../chat/thread'

const wrapper = ({ children }: { children: ReactNode }) => <AudioPlayerProvider><ChatSessionProvider>{children}</ChatSessionProvider></AudioPlayerProvider>
const say = (id: number, from: Message['from'], text: string): Message => ({ id, from, at: 1000 + id, text })

beforeEach(() => localStorage.clear())

describe('J535: more than one chat', () => {
  it('keeps the chat that was open when another starts, and goes back to it as it was left', () => {
    const { result } = renderHook(() => useChatSession(), { wrapper })
    // The demo thread is not the person's: starting a chat does not keep it.
    act(() => result.current.reset([]))
    expect(result.current.chats).toHaveLength(0)
    act(() => result.current.setMessages([say(1, 'user', 'I can’t sleep well.'), say(2, 'aurelia', 'That is the pattern I would build against.')]))
    act(() => result.current.reset([]))
    expect(result.current.chats.map((c) => c.title)).toEqual(['I can’t sleep well.'])
    expect(result.current.messages).toEqual([])
    act(() => result.current.setMessages([say(1, 'user', 'I’m stressed.'), say(2, 'aurelia', 'Let us take the edge off.')]))
    const first = result.current.chats[0].id
    act(() => result.current.openChat(first))
    expect(result.current.messages.map((m) => m.text)).toEqual(['I can’t sleep well.', 'That is the pattern I would build against.'])
    expect(result.current.chats.map((c) => c.title)).toEqual(['I’m stressed.'])
  })
  it('does not keep a chat nobody answered, or an empty one', () => {
    const { result } = renderHook(() => useChatSession(), { wrapper })
    act(() => result.current.reset([]))
    act(() => result.current.reset([]))
    act(() => result.current.setMessages([say(1, 'user', 'hello')]))
    act(() => result.current.reset([]))
    expect(result.current.chats).toHaveLength(0)
  })
  it('never lists one chat twice', () => {
    const { result } = renderHook(() => useChatSession(), { wrapper })
    act(() => result.current.reset([]))
    act(() => result.current.setMessages([say(1, 'user', 'one'), say(2, 'aurelia', 'ok')]))
    act(() => result.current.reset([]))
    const id = result.current.chats[0].id
    act(() => result.current.openChat(id))
    act(() => result.current.reset([]))
    expect(result.current.chats.map((c) => c.id)).toEqual([id])
  })
  it('J537: tags a chat with the need it is about, keeps chats on the device, and can delete one', () => {
    const first = renderHook(() => useChatSession(), { wrapper })
    act(() => first.result.current.reset([]))
    act(() => first.result.current.setMessages([say(1, 'user', 'I’m stressed.'), say(2, 'aurelia', 'Let us take the edge off.')]))
    act(() => first.result.current.reset([]))
    expect(first.result.current.chats[0]).toMatchObject({ title: 'I’m stressed.', goal: 'calm' })
    // The chat that is open when the page is left is kept too.
    act(() => first.result.current.setMessages([say(1, 'user', 'I can’t sleep well.'), say(2, 'aurelia', 'That is the pattern I would build against.')]))
    first.unmount()
    const again = renderHook(() => useChatSession(), { wrapper })
    expect(again.result.current.chats.map((c) => [c.title, c.goal])).toEqual([['I can’t sleep well.', 'sleep'], ['I’m stressed.', 'calm']])
    const id = again.result.current.chats[0].id
    act(() => again.result.current.openChat(id))
    expect(again.result.current.messages.map((m) => m.text)).toEqual(['I can’t sleep well.', 'That is the pattern I would build against.'])
    act(() => again.result.current.removeChat(again.result.current.chats[0].id))
    expect(again.result.current.chats).toHaveLength(0)
  })
})
