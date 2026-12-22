import * as React from 'react'
import { toast } from 'sonner'
import { OaChat, type OaConversation, type OaMessage } from '@registry/react/blocks/oa-chat'

const conversations: OaConversation[] = [
  {
    id: 'product-team',
    name: '产品研发协同群',
    avatarText: '研',
    lastMessage: '林晓明：[会话记录]',
    time: '17:38',
    pinned: true,
    memberCount: 12,
    notice: '本周五前完成设计系统走查与验收',
  },
  {
    id: 'design-sync',
    name: '设计系统评审',
    avatarText: '设',
    lastMessage: '陈雨桐：新 Zinc Token 已同步',
    time: '17:15',
    unread: 3,
    pinned: true,
    memberCount: 8,
  },
  {
    id: 'frontend-guild',
    name: '前端工程组',
    avatarText: '前',
    lastMessage: '周子轩：[文件] 组件清单.pdf',
    time: '16:40',
    pinned: true,
    memberCount: 15,
  },
  {
    id: 'alice',
    name: '林晓明',
    avatarText: '林',
    lastMessage: '好的，文档我晚点发群里',
    time: '16:12',
    pinned: true,
  },
  {
    id: 'bob',
    name: '陈雨桐',
    avatarText: '陈',
    lastMessage: '已提交 PR，帮忙 review 一下',
    time: '15:30',
    pinned: true,
  },
  {
    id: 'ops',
    name: '运维值班群',
    avatarText: '运',
    lastMessage: '当前服务全部健康',
    time: '14:05',
    unread: 1,
    memberCount: 6,
  },
]

const initialMessages: OaMessage[] = [
  {
    id: 'm1',
    type: 'file',
    sender: '林晓明',
    avatarText: '林',
    time: '17:32',
    fileName: '协同平台-组件交互规范-v2.fig',
    fileSize: '32.1 MB',
  },
  {
    id: 'm2',
    type: 'notice',
    actor: '林晓明',
    text: '置顶了文件',
  },
  {
    id: 'm3',
    type: 'divider',
    text: '以下为新消息',
  },
  {
    id: 'm4',
    type: 'contact',
    sender: '林晓明',
    avatarText: '林',
    time: '17:36',
    contactName: '陈雨桐',
    contactDept: '产品设计部 · 高级交互设计师',
    contactAvatarText: '陈',
  },
  {
    id: 'm5',
    type: 'record',
    sender: '林晓明',
    avatarText: '林',
    time: '17:38',
    title: '产品研发协同群的会话记录',
    lines: [
      '周子轩：富文本编辑器已支持粘贴和拖拽图片',
      '陈雨桐：暗色模式下 Switch 和 Button 对比度也修好了',
      '林晓明：收到，明天统一跑一遍 Pages 验收',
    ],
  },
]

export default function OaChatDemo() {
  const [activeId, setActiveId] = React.useState(conversations[0]!.id)
  const [messages, setMessages] = React.useState<OaMessage[]>(initialMessages)

  function handleSend(text: string) {
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        type: 'text',
        sender: '我',
        avatarText: '我',
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        content: text,
        mine: true,
      },
    ])
  }

  return (
    <OaChat
      conversations={conversations}
      activeId={activeId}
      onSelectConversation={setActiveId}
      messages={messages}
      onSend={handleSend}
      onDownloadFile={(msg) => toast.success(`开始下载：${msg.fileName}`)}
      onMessageAction={(action) => toast.info(`触发消息操作：${action}`)}
    />
  )
}
