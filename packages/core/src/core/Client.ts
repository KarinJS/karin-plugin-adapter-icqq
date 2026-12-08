import { extraApks, mergeApkList } from '@/common/apk'
import { Apk, Client, Platform } from 'icqq'

export class ICQQClient extends Client {
  async getCmdWhiteList () {
    const baseWhiteList = await super.getCmdWhiteList()
    return [
      // 后续扩展cmd
      ...baseWhiteList
    ]
  }

  /**
   * 优先使用 icqq 内置的协议版本列表（升级 icqq 后自动生效），
   * 再把手动补充里 icqq 没有的版本按版本号插入。
   */
  getApkInfoList (platform: Platform): Apk[] {
    let base: Apk[] = []
    try {
      base = super.getApkInfoList(platform)
    } catch {
      // icqq 在版本列表为空时会抛错（例如自定义协议），此时只使用补充列表
    }
    return mergeApkList(base, extraApks[platform])
  }
}
