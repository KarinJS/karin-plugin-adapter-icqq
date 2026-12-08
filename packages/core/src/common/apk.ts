import { Platform, Apk } from 'icqq'
import { mobile, tim, watch } from './device'

/** 与 icqq 内置 aPad 列表保持一致的转换规则 */
const toApad = (apk: Apk): Apk => ({
  ...apk,
  subid: apk.apad_subid || apk.subid,
  display: apk.apad_subid ? 'aPad' : apk.display
})

/**
 * 手动维护的补充协议版本。
 *
 * 运行时以 icqq 内置的 APK 列表为主，这里只用于补齐 icqq 尚未收录的版本。
 * 相同版本以 icqq 的数据为准，因此升级 icqq 后无需再同步整个版本表。
 */
export const extraApks: Partial<Record<Platform, Apk[]>> = {
  [Platform.Android]: mobile,
  [Platform.aPad]: mobile.map(toApad),
  [Platform.Watch]: watch,
  [Platform.Tim]: tim
}

/** 把版本号拆成数字段，便于比较 9.3.60.41075 与 9.2.10.29175 */
const versionParts = (apk: Apk): number[] =>
  String(apk.version || apk.ver).split('.').map(part => Number.parseInt(part, 10) || 0)

const compareVersion = (a: Apk, b: Apk): number => {
  const left = versionParts(a)
  const right = versionParts(b)
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

/**
 * 以 icqq 内置列表为基准，把手动补充里 icqq 没有的版本按版本号从新到旧插入。
 * 重复版本保留 icqq 的数据，避免内置列表被旧的手动副本覆盖。
 */
export function mergeApkList (base: Apk[], extras: Apk[] = []): Apk[] {
  const merged = [...base]
  const seen = new Set(merged.map(apk => apk.version))

  for (const extra of extras) {
    if (!extra?.version || seen.has(extra.version)) continue
    seen.add(extra.version)
    const index = merged.findIndex(apk => compareVersion(apk, extra) < 0)
    if (index === -1) merged.push(extra)
    else merged.splice(index, 0, extra)
  }

  return merged
}
