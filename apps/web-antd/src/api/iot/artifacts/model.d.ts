export interface ProductsVO {
  /**
   * id
   */
  id: string | number;

  /**
   * 软件名称
   */
  name?: string;

  /**
   * 软件描述
   */
  description?: string;

  /**
   * 软件图标URL
   */
  logoUrl?: string;

  /**
   * 软件下载站点URL
   */
  homepageUrl?: string;

  /**
   * 软件状态(active, inactive, deprecated)
   */
  status?: string;
}

export interface RecordsVO {
  /**
   * ID
   */
  id: string | number;
  /**
   * 下载的版本ID
   */
  versionId?: string | number;

  /**
   * 下载IP地址
   */
  ipAddress?: string;

  /**
   * 用户代理信息
   */
  userAgent?: string;

  /**
   * 下载时间
   */
  downloadTime?: string;
}
export interface VersionsVO {
  /**
   * ID
   */
  id: string | number;

  /**
   * 所属产品ID
   */
  productId?: string | number;

  /**
   * 版本号，如1.0.0
   */
  versionNumber?: string;

  /**
   * 发布日期
   */
  releaseDate?: string;

  /**
   * 更新日志
   */
  changelog?: string;

  /**
   * 安装包下载链接
   */
  downloadUrl?: string;

  /**
   * 文件大小，单位字节
   */
  fileSize?: number;

  /**
   * MD5校验和
   */
  md5Checksum?: string;

  /**
   * SHA256校验和
   */
  sha256Checksum?: string;

  /**
   * 操作系统兼容性(windows_amd64、android、linux_amd64、linux_arm64)
   */
  osCompatibility?: string;

  /**
   * 硬件要求
   */
  hardwareRequirements?: string;

  /**
   * 版本类型 (alpha,beta,stable)
   */
  versionType?: string;

  /**
   * 是否为最新版本
   */
  isLatest?: number;

  /**
   * 版本状态 (released, archived, deleted)
   */
  status?: string;
}
