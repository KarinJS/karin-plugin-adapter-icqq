import { MessageElem, Quotable, segment as Segment } from 'icqq'
import { Contact, Elements, segment, SendElement, type KarinButton } from 'node-karin'
import { AdapterICQQ } from './index'

/**
 * icqq转Karin
 * @returns Karin格式消息
 */
export async function AdapterConvertKarin (bot: AdapterICQQ, data: Array<MessageElem>, contact: Contact, source?: Quotable): Promise<Array<Elements>> {
  const elements = []
  if (source) {
    contact.scene === 'group'
      ? elements.push(segment.reply((await bot.super.pickGroup(Number(contact.peer)).getChatHistory(source.seq, 1))[0].message_id))
      : elements.push(segment.reply((await bot.super.pickFriend(Number(contact.peer)).getChatHistory(source.time, 1))[0].message_id))
  }
  for (const i of data) {
    switch (i.type) {
      case 'text':
        elements.push(segment.text(i.text))
        break
      case 'face':
        elements.push(segment.face(i.id, i.big))
        break
      case 'image':
        elements.push(segment.image(i.url || i.file.toString(), { summary: i.summary, height: i.height, width: i.width, fid: String(i.fid), md5: i.md5 }))
        break
      case 'record':
        elements.push(segment.record(i.url || i.file.toString(), false, { fid: i.fid, md5: i.md5 }))
        break
      case 'video': {
        const actions = {
          true: {
            group: bot.super.pickGroup(+contact.peer).getNTVideoUrl,
            friend: bot.super.pickFriend(+contact.peer).getNTVideoUrl
          },
          false: {
            group: bot.super.pickGroup(+contact.peer).getVideoUrl,
            friend: bot.super.pickFriend(+contact.peer).getVideoUrl
          }
        } as const
        const url = await actions[String(!!i.nt) as keyof typeof actions]?.[contact.scene === 'group' ? 'group' : 'friend'](i).catch(() => '') || ''
        elements.push(segment.video(url))
        break
      }

      case 'at': {
        const qq = String(i.qq)
        elements.push(segment.at(qq, i.text))
        break
      }
      case 'location':
        elements.push(segment.location(i.lat, i.lng, i.name || '', i.address || ''))
        break
      case 'json':
        elements.push(segment.json(i.data))
        break
      case 'xml':
        elements.push(segment.xml(i.data))
        break
      case 'markdown':
        elements.push(segment.markdown(i.content, i.config))
        break
      case 'button': {
        // icqq 的 button 元素是 QQ 官方按钮（rows[].buttons[]），转成 Karin keyboard 交给面板/下游插件
        const rows = (i.content?.rows || []).map(row => (row.buttons || []).map((btn) => {
          const action = btn.action || {}
          const button: KarinButton = {
            text: btn.render_data?.label || '',
            show: btn.render_data?.visited_label || undefined,
            style: btn.render_data?.style,
            tips: action.unsupport_tips
          }
          /** icqq: 0=跳转 1=回调 2=指令 */
          if (action.type === 0) {
            button.link = action.data
          } else {
            button.data = action.data
            if (action.type === 1) button.callback = true
            if (action.enter) button.enter = true
            if (action.reply) button.reply = true
          }
          const permission = action.permission
          if (permission?.type === 1) button.admin = true
          else if (permission?.type === 0) button.list = permission.specify_user_ids || []
          else if (permission?.type === 3) button.role = permission.specify_role_ids || []
          return button
        }))
        elements.push(segment.keyboard(rows))
        break
      }
      case 'long_msg': {
        elements.push(segment.longMsg(i.resid))
        break
      }
      default: {
        elements.push(segment.text(JSON.stringify(i)))
      }
    }
  }
  return elements
}

/**
 * 生成各音乐平台的分享链接
 * @param platform 音乐平台
 * @param id 歌曲 ID
 */
const musicUrl = (platform: 'qq' | '163' | 'migu' | 'kugou' | 'kuwo', id: string): string => {
  switch (platform) {
    case 'qq':
      return `https://y.qq.com/n/ryqq/songDetail/${id}`
    case '163':
      return `https://music.163.com/song?id=${id}`
    case 'migu':
      return `https://music.migu.cn/v3/music/song/${id}`
    case 'kugou':
      return `https://www.kugou.com/song/#hash=${id}`
    case 'kuwo':
      return `https://www.kuwo.cn/play_detail/${id}`
  }
}

/**
 * Karin转icqq
 * @param data Karin格式消息
 */
export const KarinConvertAdapter = async (bot: AdapterICQQ, data: Array<SendElement>): Promise<Array<MessageElem>> => {
  const elements: Array<MessageElem> = []
  for (const i of data) {
    switch (i.type) {
      case 'text':
        elements.push(Segment.text(i.text))
        break
      case 'face':
        elements.push(Segment.face(i.id, i.isBig))
        break
      case 'at':
        elements.push(Segment.at(Number(i.targetId), i.name))
        break
      case 'reply':
        elements.push({ type: 'reply', id: i.messageId })
        break
      case 'image': {
        const img = Segment.image(i.file)
        img.summary = i.summary
        img.height = i.height
        img.width = i.width
        elements.push(img)
        break
      }
      case 'video': {
        elements.push(Segment.video(i.file))
        break
      }
      case 'file': {
        // 不支持通过这里发送文件
        break
      }
      case 'xml': {
        elements.push(Segment.xml(i.data))
        break
      }
      case 'json': {
        elements.push(Segment.json(i.data))
        break
      }
      case 'record': {
        elements.push(Segment.record(i.file))
        // elements.push({ type: 'record', data: { file: i.file, magic: i.magic || false } })
        break
      }
      case 'music': {
        if (i.platform === 'custom') {
          // ICQQ不支持custom
        } else {
          const url = musicUrl(i.platform, i.id)
          elements.push(Segment.share(url, '音乐分享', undefined, '点击播放'))
        }
        break
      }
      case 'markdown': {
        elements.push(Segment.markdown(i.markdown, i.config))
        break
      }
      case 'location': {
        elements.push(Segment.location(i.lat, i.lon, i.title, i.address))
        break
      }
      case 'longMsg': {
        elements.push(Segment.long_msg(i.id))
        break
      }
      case 'dice': {
        elements.push(Segment.dice(i.id))
        break
      }
      case 'rps': {
        elements.push({ type: i.type, id: i.id })
        break
      }
      case 'share': {
        elements.push(Segment.share(i.url, i.title, i.content, i.image))
        break
      }
      case 'raw': {
        elements.push(i.data)
        break
      }
      case 'button':
      case 'keyboard':
      case 'contact':
      case 'gift':
      case 'weather':
      case 'basketball':
      default: {
        elements.push(Segment.text(JSON.stringify(i)))
        break
      }
    }
  }
  return elements as Array<MessageElem>
}
