
import { SolutionSection, CaseChapter } from './types';

const PROD_IMG = {
  tower: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&q=80&w=500',
  rack: 'https://images.unsplash.com/photo-1558494949-ef526b0042a0?auto=format&fit=crop&q=80&w=500',
  high_density: 'https://images.unsplash.com/photo-1551703599-6b3e8379aa8c?auto=format&fit=crop&q=80&w=500',
  surveillance: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&q=80&w=500'
};

// 模拟文章内部章节
const MANU_CHAPTERS: CaseChapter[] = [
  { title: '现状审计', content: '在数字化转型初期，该企业首先面临的是资产现状的梳理。原有的存储架构已经运行超过 5 年，存在严重的性能瓶颈。通过全方位的 IT 审计发现，核心 ERP 系统的数据库在高峰期延迟显著，且缺乏有效的异地灾备机制。\n\n随着生产规模的扩大，非结构化数据的增长速度远超预期。原本分散的存储设备形成了数据孤岛，管理维护成本居高不下，且面临着严重的数据一致性风险。' },
  { title: '痛点剖析', content: '深入业务一线后，痛点愈发清晰：生产线数据采集频率提升导致存储 IOPS 告急；研发中心的 TB 级设计图纸缺乏精细化权限管控；勒索病毒的威胁如悬头之剑，原有的备份机制已无法应对现代加密攻击。\n\n特别是针对高并发访问的读写需求，现有的网络骨干带宽已显疲态。IT 团队每天花费大量时间处理因存储延迟导致的业务中断投诉，严重阻碍了企业的工业 4.0 进化进程。' },
  { title: '架构演进', content: '方案决定采用群晖 SA3400D 作为核心。这不仅是硬件的更迭，更是向“双控双活”架构的演进。通过非透明桥接技术，实现了控制器的秒级切换，为业务连续性铺设了坚实的基础底座。\n\n在底层架构上，引入了 Btrfs 文件系统，利用其先进的写时复制（CoW）技术，在不占用额外空间的前提下，实现了对 PB 级数据的实时快照。' },
  { title: '灾备部署', content: '利用 Snapshot Replication 构建了多维度的保护网。本地秒级快照确保了误删后的极速恢复，而每隔 1 小时同步一次的异地副本，则构成了针对机房级灾难的坚实防线。\n\n此外，通过 Active Backup for Business，实现了对物理服务器、虚拟机以及 PC 终端的统一备份，真正做到了“一站式”灾备管理，大大简化了运维复杂度。' },
  { title: '安全加固', content: '引入 WORM 技术，为核心账套数据划定了“不可逾越之红线”。在 30 天的锁定期内，数据具备绝对的免疫力。配合 Active Insight，IT 管理员实现了对系统健康度的 24/7 实时监控与预警。\n\n针对外网访问，实施了严格的双重验证（2FA）与自适应保护机制，确保每一个进入内网的数据请求都经过严苛的安全审计。' },
  { title: '效率提升', content: '群晖 Drive 的上线彻底重塑了协同办公。研发图纸的流转不再依赖物理介质，智能搜索功能让跨部门协作的沟通成本降低了 30%。通过 Hybrid Share，冷热数据实现了按需流转，优化了带宽利用。\n\n通过 WebDAV 协议与现有办公系统对接，实现了文件的无缝调用。员工可以随时随地、安全地访问所需资料，极大地提升了生产力。' },
  { title: '总结展望', content: '部署完成后，企业不仅解决了燃眉之急，更获得了一套可成长的数字化平台。未来，这套架构将无缝支持 AI 视觉检测等更高级别的工业 4.0 应用，实现从“制造”到“智造”的终极飞跃。\n\n随着数字化程度的加深，群晖将继续作为其坚实的数据底座，支撑起更高维度的业务创新与管理变革。' }
];

// 模拟实施案例的章节 (与方案章节结构一致但内容不同)
const CASE_CHAPTERS: CaseChapter[] = [
  { title: '项目背景', content: '某汽车配件商作为行业隐形冠军，拥有 3 个生产基地。原有的存储系统在应对高并发生产订单时频繁崩溃，导致停工损失巨大。客户急需一套具备金融级可靠性的存储与灾备方案。' },
  { title: '技术选型', content: '经过多轮压力测试，SA3400D 以其优异的性价比和稳定性脱颖而出。其具备的硬件冗余设计和双控制器架构，完美匹配了制造业 24/7 不间断运行的严苛要求。' },
  { title: '架构实现', content: '采用 25GbE 骨干网直连，配合全闪存读写缓存，将 ERP 响应时间从平均 500ms 降低到了 50ms。实现了生产数据的“零感”写入，极大地释放了生产线的算力潜能。' },
  { title: '实施细节', content: '整个部署周期仅用时 72 小时。通过迁移工具实现了旧数据的无损转换。在实施过程中，重点优化了 RAID 策略与 Snapshot 的快照频率，确保在极端压力下的系统稳定性。' },
  { title: '安全验收', content: '通过了勒索病毒模拟攻防演练。WORM 锁定的快照在模拟攻击中表现优异，数据恢复时间 RTO 低于 10 分钟。客户安全部门给予了高度评价。' },
  { title: '成果展示', content: '上线以来，该企业存储系统实现了零意外停机。IT 运维工作量降低了 60%，研发协同效率提升了 40%。实现了从被动灭火到主动治理的 IT 管理模式转型。' },
  { title: '后续扩展', content: '目前已预留了 PB 级扩展接口。未来将基于 Active Backup 进一步整合全球分支机构的备份体系，构建一套覆盖全球的私有云数据中心。' }
];

export const CASES: SolutionSection[] = [
  {
    id: 'manufacturing',
    title: '制造行业：ERP 核心存储与灾备方案',
    subtitle: '高可用性与防勒索案例',
    description: '针对离散制造业 ERP 系统的高并发需求，通过群晖全闪存阵列与 WORM 不可篡改快照技术，确保业务连续性 RTO < 15 分钟。',
    image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=1200',
    bgColor: 'bg-slate-50',
    accentColor: 'text-blue-600',
    features: ['SA3400D 双控', 'Immutable Snapshot', '25GbE 网络'],
    details: {
      specs: [{ label: '核心节点', value: 'Synology SA3400D x 2' }, { label: '网络骨干', value: 'Dual 25GbE' }],
      relatedProducts: [
        { name: '塔式性能旗舰', model: 'DS1825+', image: PROD_IMG.tower, description: '8 盘位扩展性' },
        { name: '全闪存阵列', model: 'FS3410', image: PROD_IMG.rack, description: '350K IOPS' },
        { name: '海量存储巨兽', model: 'HD6500', image: PROD_IMG.high_density, description: '4U 60 盘位' }
      ],
      relatedCases: [
        { client: '某汽车配件商', title: '跨国生产基地灾备同步', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '精密模具龙头', title: '研发数据管理实践', image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '电子代工厂', title: '数字化生产管理系统', image: 'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '重型装备集团', title: '工业物联网数据底座', image: 'https://images.unsplash.com/photo-1537462715879-360eeb61a0ad?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '新能源电池厂', title: '高频产线数据采集与归档', image: 'https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '生物制药实验室', title: 'GMP合规数据长期保存', image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '智慧物流园区', title: '监控视频云存储集中管理', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS }
      ],
      pages: [
        { title: '01 方便面机机械制造解决方案', icon: 'CHALLENGE', content: '深度解析群晖在方便面机制造线的核心落地场景。', sections: MANU_CHAPTERS, tags: ['响应延迟 > 3s', '停工损失 120W+'] },
        { title: '02 飞机发动机 PLM 存储解决方案', icon: 'TECH', content: '针对高精尖航空制造的高可用架构演进。', sections: MANU_CHAPTERS, tags: ['NTB 双控', '10s 切换'] },
        { title: '03 汽车整车生产线高可用灾备方案', icon: 'DR', content: '构建全链条的生产业务连续性保障。', sections: MANU_CHAPTERS, tags: ['5min RPO', '3-2-1 架构'] },
        { title: '04 半导体芯片无尘车间数据监控方案', icon: 'SECURITY', content: '在极端环境下确保每一条生产日志的绝对安全。', sections: MANU_CHAPTERS, tags: ['不可篡改存储', '防勒索'] },
        { title: '05 工业机器人协同设计方案', icon: 'TECH', content: '通过高性能存储加速工业机器人的 3D 设计协同。', sections: MANU_CHAPTERS, tags: ['协同设计', '高 IOPS'] },
        { title: '06 工程机械全生命周期数据方案', icon: 'SECURITY', content: '实现从研发到售后全生命周期的数据闭环管理。', sections: MANU_CHAPTERS, tags: ['生命周期', '数据归档'] },
        { title: '07 精密模具高可用存储方案', icon: 'DR', content: '为精密模具加工提供零停机风险的存储环境。', sections: MANU_CHAPTERS, tags: ['精密制造', '零故障'] }
      ]
    }
  },
  {
    id: 'healthcare',
    title: '医疗行业：PACS 影像云存储与秒级调阅',
    subtitle: '智慧医疗海量数据管理',
    description: '通过高密度存储服务器 HD6500 与全闪存加速，为医院提供秒级调阅 3D 影像，提升门诊效率。',
    image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&q=80&w=1200',
    bgColor: 'bg-white',
    accentColor: 'text-emerald-600',
    features: ['PB 级扩容', '影像秒级调阅', '等保合规'],
    details: {
      specs: [{ label: '存储架构', value: 'HD6500' }, { label: '调阅速度', value: '秒级响应' }],
      relatedProducts: [
        { name: '存储巨兽', model: 'HD6500', image: PROD_IMG.high_density, description: '4U 60 盘位' },
        { name: '机架式高性能', model: 'RS4021xs+', image: PROD_IMG.rack, description: '3U 16 盘位' },
        { name: '全闪存加速', model: 'FS2500', image: PROD_IMG.rack, description: '低延迟调阅' }
      ],
      relatedCases: [
        { client: '某省级医院', title: '影像数据集中化存储项目', image: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '区域医疗中心', title: '分级诊疗影像共享平台', image: 'https://images.unsplash.com/photo-1538108149393-fdfd81895907?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS },
        { client: '心脑血管研究所', title: '高频 CT 影像快速分析存储', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=600', sections: CASE_CHAPTERS }
      ],
      pages: [
        { title: '01 智慧医院 PACS 影像存储集群方案', icon: 'CHALLENGE', content: 'HD6500 提供了 PB 级的海量空间与秒级调阅能力。', sections: MANU_CHAPTERS, tags: ['1.5TB 增量', '秒级调阅'] },
        { title: '02 跨院区医学影像云协同调阅平台', icon: 'CHALLENGE', content: '解决分级诊疗背景下影像数据。', sections: MANU_CHAPTERS, tags: ['协同调阅', '医疗云'] },
        { title: '03 医疗等保三级数据安全容灾方案', icon: 'CHALLENGE', content: '确保医疗数据符合国家合规要求。', sections: MANU_CHAPTERS, tags: ['等保合规', '双活备份'] },
        { title: '04 手术视频教学资源归档与分发系统', icon: 'CHALLENGE', content: '高清手术视频的集中存储。', sections: MANU_CHAPTERS, tags: ['视频归档', '在线教学'] }
      ]
    }
  }
];
