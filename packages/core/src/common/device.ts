import { Apk, core as icqqCore } from 'icqq'

/**
 * 手动维护的协议版本补充表。
 *
 * 运行时优先使用 icqq 内置的 APK 列表，只有 icqq 中不存在的版本才会从这里补入，
 * 同版本以 icqq 为准。升级 icqq 后无需同步本文件；新增版本在对应数组里追加即可。
 */
const androidDefaults = {
  id: 'com.tencent.mobileqq',
  nt: true,
  appid: 16,
  app_key: '0S200MNJT807V3GE',
  sign: Buffer.from('a6b745bf24a2c277527716f6f36eb68d', 'hex'),
  main_sig_map: 16724722,
  sub_sig_map: 66560,
  display: 'Android',
  device_type: -1,
  bitmap: 0x08f7ff7c,
  client_ver: 0,
  login_platform: icqqCore.NTLoginPlatform.Android
}

export const mobile: Apk[] = [
  // 2026-09-08 发布，数据取自 QQ 官方 APK 信息
  // 下载：https://downv6.qq.com/qqweb/QQ_1/android_apk/9.3.60_23e3f34e30110797.apk
  // fekit：sq_8.6.9_7fc8c21a8（7.32MB，CRC32 2fcf50be）
  {
    name: 'A9.3.60.e79a986c',
    version: '9.3.60.41075',
    ver: '9.3.60',
    subid: 537389183,
    apad_subid: 537389222,
    qua: 'V1_AND_SQ_9.3.60_16070_YYB_D',
    channel: 'GuanWang',
    sdkver: '6.0.0.2591',
    buildtime: 1784552169,
    ssover: 22,
    fekit_ver: '8.609.1086'
  }
  // 待新增版本
].map(apk => ({ ...androidDefaults, ...apk }))

/** 待新增版本 */
export const tim: Apk[] = []

/** 待新增版本 */
export const watch: Apk[] = []
