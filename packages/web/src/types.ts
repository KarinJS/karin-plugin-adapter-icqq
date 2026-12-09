export type AccountStatus = 'online' | 'offline' | 'starting' | 'error' | 'disabled'

export type VerificationType = 'slider' | 'auth' | 'device'

export type VerificationStatus =
  | 'creating'
  | 'pending'
  | 'submitting'
  | 'solved'
  | 'approved'
  | 'cancelled'
  | 'expired'
  | 'error'

export interface Verification {
  id: string
  type: VerificationType
  status: VerificationStatus
  url: string | null
  officialUrl: string | null
  phone: string | null
  message: string
  createdAt: number
  expiresAt: number | null
  canRetry: boolean
  canSms: boolean
}

export type Platform = 1 | 2 | 3 | 4 | 5 | 6

export type LogLevel = 'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal' | 'mark' | 'off'

export interface AccountCfg {
  platform: Platform
  ver: string
  ignore_self: boolean
  sign_api_addr: string
  cache_group_member: boolean
  log_level: LogLevel
  data_dir?: string
  ffmpeg_path?: string
  ffprobe_path?: string
}

export interface AccountRuntime {
  status: AccountStatus
  message: string
  updatedAt: number
  startedAt?: number
}

export interface Account {
  qq: number
  enable: boolean
  hasPassword: boolean
  /** 明文密码；旧版 core 可能不返回该字段 */
  password?: string
  cfg: AccountCfg
  runtime: AccountRuntime
  verification?: Verification
}

export interface AccountsPayload {
  signApiAddr: string
  captchaApi: string
  list: Account[]
  icqqVersion: string
  configPath: string
  summary: {
    total: number
    enabled: number
    online: number
  }
}

export interface AccountInput {
  qq: number
  password?: string
  clearPassword?: boolean
  enable: boolean
  platform: Platform
  ver: string
  ignoreSelf: boolean
  signApiAddr: string
  cacheGroupMember: boolean
  logLevel: LogLevel
  ffmpegPath: string
  ffprobePath: string
}

/** icqq 支持的协议版本 */
export interface ApkVersionOption {
  /** 短版本号，例如 9.3.60，保存到账号配置的 ver */
  ver: string
  /** 该短版本对应的第一个协议包的完整版本号，仅用于展示和搜索 */
  version: string
  /** 协议包名称 */
  name: string
  /** 协议设备显示名 */
  display: string
}

/** 各登录平台支持的协议版本，key 为平台编号 */
export interface ApkVersionsPayload {
  icqqVersion: string
  platforms: Record<string, ApkVersionOption[]>
}

export interface MutationResult extends AccountsPayload {
  account?: Account
  qq?: number
}

export interface RuntimeMutationResult {
  qq?: number
  status: AccountStatus
  message?: string
  updatedAt?: number
}
