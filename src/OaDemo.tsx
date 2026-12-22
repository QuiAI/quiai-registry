import * as React from 'react'
import { toast } from 'sonner'
import { ChatComposer } from '@registry/react/blocks/oa/chat-composer'
import { ChatHeader } from '@registry/react/blocks/oa/chat-header'
import {
  ConversationList,
  type ConversationItem,
} from '@registry/react/blocks/oa/conversation-list'
import { MessageCard, type OaMessageData } from '@registry/react/blocks/oa/message-card'

const conversations: ConversationItem[] = [
  {
    id: 'product-team',
    name: '产品研发协同群',
    avatarText: '研',
    lastMessage: '林晓明：[会话记录]',
    time: '17:38',
    pinned: true,
  },
  {
    id: 'design-sync',
    name: '设计系统评审',
    avatarText: '设',
    lastMessage: '陈雨桐：新 Zinc Token 已同步',
    time: '17:15',
    unread: 3,
    pinned: true,
  },
  {
    id: 'frontend-guild',
    name: '前端工程组',
    avatarText: '前',
    lastMessage: '周子轩：[文件] 组件清单.pdf',
    time: '16:40',
    pinned: true,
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
  },
]

const sampleMessages: OaMessageData[] = [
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
  {
    id: 'm6',
    type: 'text',
    sender: '我',
    avatarText: '我',
    time: '17:39',
    content: '收到，组件拆分已上线，按需安装即可。',
    mine: true,
  },
]

export default function OaDemo({ slug }: { slug: string }) {
  const [activeId, setActiveId] = React.useState(conversations[0]!.id)

  if (slug === 'conversation-list') {
    return (
      <div className="h-[520px] max-w-xs">
        <ConversationList items={conversations} activeId={activeId} onSelect={setActiveId} />
      </div>
    )
  }

  if (slug === 'chat-header') {
    return (
      <div className="flex max-w-2xl flex-col gap-3">
        <ChatHeader
          title="产品研发协同群"
          avatarText="研"
          memberCount={12}
          notice="本周五前完成设计系统走查与验收"
          onCall={() => toast.info('发起语音通话')}
          onSearch={() => toast.info('打开聊天记录搜索')}
          onSettings={() => toast.info('打开会话设置')}
        />
        <ChatHeader title="林晓明" avatarText="林" notice="产品部 · 在线" />
      </div>
    )
  }

  if (slug === 'message-card') {
    return (
      <div className="flex max-w-2xl flex-col gap-4 rounded-xl border border-border bg-muted/15 p-4">
        {sampleMessages.map((message) => (
          <MessageCard
            key={message.id}
            message={message}
            onDownloadFile={(msg) => toast.success(`开始下载：${msg.fileName}`)}
            onAction={(action) => toast.info(`触发消息操作：${action}`)}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-2xl">
      <ChatComposer
        placeholder="发送给 产品研发协同群"
        onSend={(text) => toast.success(`已发送：${text}`)}
        onEmoji={() => toast.info('打开表情面板')}
        onImage={() => toast.info('选择图片')}
        onFile={() => toast.info('选择附件')}
      />
    </div>
  )
}
