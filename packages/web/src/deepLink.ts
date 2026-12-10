/**
 * QQ 官方验证链接的打开策略。
 *
 * 手机浏览器优先唤起 QQ，让验证页面在 QQ 内置浏览器中打开（QQ 登录态可直接复用）；
 * 如果系统没有让 QQ 接管页面，再退回浏览器直接打开。
 */

/** QQ 内置浏览器的深链，按顺序尝试不同的 scheme */
const QQ_WEBVIEW_SCHEMES: Array<(url: string) => string> = [
  url => `mqq://webview?url=${encodeURIComponent(url)}`,
  url => `mqqapi://webview?url=${encodeURIComponent(url)}`
]

const MOBILE_UA = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|OpenHarmony/i

/** 每次唤起后等待多久再确认是否成功 */
const LAUNCH_PROBE_DELAY = 900

/** 是否运行在手机/平板浏览器中 */
export function isMobileDevice (): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  if (MOBILE_UA.test(ua)) return true
  /** iPadOS 13+ 的 Safari 默认使用桌面版 UA，需要借助触摸点判断 */
  return /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1
}

/** 是否 iOS/iPadOS：这些系统不允许用 iframe 唤起自定义 scheme */
function isIOS (): boolean {
  if (typeof navigator === 'undefined') return false
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (/Macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
}

/**
 * 触发自定义 scheme。
 * Android 用隐藏 iframe，唤起失败时不会把管理页面导航到错误页；
 * iOS 必须直接跳转，由系统弹出「在 QQ 中打开」确认框。
 */
function launchScheme (scheme: string): void {
  if (isIOS()) {
    window.location.href = scheme
    return
  }

  const frame = document.createElement('iframe')
  frame.setAttribute('aria-hidden', 'true')
  frame.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;border:0;opacity:0;pointer-events:none;'
  frame.src = scheme
  document.body.appendChild(frame)
  window.setTimeout(() => frame.remove(), 1500)
}

export interface OpenOfficialOptions {
  /** 无法唤起 QQ 时是否用浏览器打开，默认 true */
  fallbackToBrowser?: boolean
}

/**
 * 打开 QQ 官方验证页面。
 * - 手机浏览器：依次尝试 QQ 深链；页面被 QQ 接管则停止，否则退回浏览器打开
 * - 桌面浏览器：无法调用手机 QQ，直接用新标签页打开
 */
export function openOfficialUrl (url: string, options: OpenOfficialOptions = {}): void {
  const fallbackToBrowser = options.fallbackToBrowser !== false

  if (!isMobileDevice()) {
    if (fallbackToBrowser) window.open(url, '_blank', 'noopener,noreferrer')
    return
  }

  let leftPage = false
  const markLeft = (): void => { leftPage = true }
  const onVisibilityChange = (): void => {
    if (document.visibilityState === 'hidden') leftPage = true
  }

  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('pagehide', markLeft, { once: true })

  const cleanup = (): void => {
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', markLeft)
  }

  const fallback = (): void => {
    cleanup()
    if (!fallbackToBrowser) return

    /**
     * 优先在新标签页打开，保留管理页面，方便验证完成后回来点「重新上线」；
     * 浏览器拦截弹窗时退回当前标签页。
     */
    try {
      const opened = window.open(url, '_blank')
      if (opened) {
        try {
          opened.opener = null
        } catch {
          // 忽略跨域窗口的 opener 设置失败
        }
        return
      }
    } catch {
      // 忽略弹窗拦截异常，继续使用当前标签页
    }

    window.location.assign(url)
  }

  const attempt = (index: number): void => {
    if (leftPage) {
      cleanup()
      return
    }
    if (index >= QQ_WEBVIEW_SCHEMES.length) {
      fallback()
      return
    }

    launchScheme(QQ_WEBVIEW_SCHEMES[index](url))
    window.setTimeout(() => attempt(index + 1), LAUNCH_PROBE_DELAY)
  }

  attempt(0)
}
