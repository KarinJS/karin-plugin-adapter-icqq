import karin, { config, contactFriend, logger, segment } from 'node-karin'
import lodash from 'node-karin/lodash'
import moment from 'node-karin/moment'

class Common {
  /**
   * 生成随机数
   * @param min - 最小值
   * @param max - 最大值
   * @returns
   */
  random (min: number, max: number) {
    return lodash.random(min, max)
  }

  /**
   * 睡眠函数
   * @param ms - 毫秒
   */
  sleep (ms: number | undefined) {
    return new Promise(resolve => setTimeout(resolve, ms))
  }

  /**
   * 使用moment返回时间
   * @param format - 格式
   */
  time (format = 'YYYY-MM-DD HH:mm:ss') {
    return moment().format(format)
  }
}

/**
 * 随机一个Bot给全部主人、管理员发送消息
 * @param message 消息内容
 */
export const sendToAllAdmin = async (message: string) => {
  const Botlist = karin.getAllBotID()
  const data = Botlist.filter(item => item !== 'console')
  const BotId = data[Math.floor(Math.random() * data.length)]
  const MasterList = [...config.master(), ...config.admin()]
  // 标准输入直接用logger发
  logger.info(message)
  if (!BotId) return true
  const bot = karin.getBot(BotId)
  if (!bot) return true
  const Friends = await bot?.getFriendList()
  if (!Friends) return true
  const list = Friends.filter(i => MasterList.includes(i.userId))
  for (const id of list) {
    try {
      await bot.sendMsg(karin.contactFriend(id.userId), [segment.text(message)])
    } catch (error) {
      logger.bot('info', BotId, `[${id}] 发送主动消息失败:`)
      logger.error(error)
    }
  }
}

export const common = new Common()
