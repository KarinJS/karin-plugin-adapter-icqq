import { core, type Apk, type Platform } from 'icqq'
import { extraApks, mergeApkList } from '@/common/apk'

/** 协议版本选项，供账号管理页面选择 */
export interface ApkVersionOption {
  /** 短版本号，例如 `9.3.60`，icqq 配置中的 ver 使用的就是它 */
  ver: string
  /** 该短版本对应的第一个协议包的完整版本号（仅用于展示和搜索） */
  version: string
  /** 协议包名称，例如 `A9.3.60.e79a986c` */
  name: string
  /** 协议设备显示名，例如 `Android` / `aPad` / `Watch` */
  display: string
}

/**
 * icqq 内置的协议版本读取函数。
 * 除 `Platform.Custom` 外都不依赖 Client 实例，这里用空对象作为 this 调用即可。
 */
const readBuiltinApkList = core.getApkInfoList as unknown as (platform: Platform) => Apk[]

/**
 * 获取某个登录平台支持的协议版本列表。
 *
 * 与运行时 `ICQQClient.getApkInfoList` 一致：以 icqq 内置列表为主，
 * 再合并 `common/apk.ts` 中手动补充的版本。
 * 列表按短版本号去重（例如 `9.1.15`），因为 icqq 的 `ver` 配置使用短版本，
 * 且运行时会取第一个匹配的协议包；完整版本号仅用于展示和搜索。
 */
export function getApkVersionOptions (platform: number): ApkVersionOption[] {
  let builtin: Apk[] = []
  try {
    builtin = readBuiltinApkList(platform as Platform)
  } catch {
    // icqq 在版本列表为空时会抛错，此时只使用手动补充列表
  }

  const seen = new Set<string>()
  const options: ApkVersionOption[] = []

  for (const apk of mergeApkList(builtin, extraApks[platform as Platform])) {
    const ver = String(apk.ver || apk.version || '').trim()
    if (!ver || seen.has(ver)) continue
    seen.add(ver)
    options.push({
      ver,
      version: String(apk.version || ver).trim(),
      name: apk.name || '',
      display: apk.display || ''
    })
  }

  return options
}
