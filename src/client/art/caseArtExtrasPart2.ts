/**
 * Nights 6–10 扩展写实油画 WebP 静态映射（P1 独立零冲突文件）
 * 覆盖卷宗：kirk-o-field、joan-of-arc、iron-mask、alexander-cup、knights-templar
 * 每卷 4 位关联历史人物头像（fig_<id>.webp，宽 <= 512px，<= 60KB）
 * + 5 种独立结局油画（ending_<endingId>.webp，16:9 宽 <= 960px，<= 85KB），共 45 张。
 */
export const CASE_ART_EXTRAS_PART2: Record<
  string,
  { figures: Record<string, string>; endings: Record<string, string> }
> = {
  'kirk-o-field': {
    figures: {
      darnley: '/art/kirk-o-field/fig_darnley.webp',
      bothwell: '/art/kirk-o-field/fig_bothwell.webp',
      'mary-stuart': '/art/kirk-o-field/fig_mary-stuart.webp',
      taylor: '/art/kirk-o-field/fig_taylor.webp',
    },
    endings: {
      truth: '/art/kirk-o-field/ending_truth.webp',
      curved: '/art/kirk-o-field/ending_curved.webp',
      scapegoat: '/art/kirk-o-field/ending_scapegoat.webp',
      sealed: '/art/kirk-o-field/ending_sealed.webp',
      partial: '/art/kirk-o-field/ending_partial.webp',
    },
  },
  'joan-of-arc': {
    figures: {
      joan: '/art/joan-of-arc/fig_joan.webp',
      warwick: '/art/joan-of-arc/fig_warwick.webp',
      loiseleur: '/art/joan-of-arc/fig_loiseleur.webp',
      ladvenu: '/art/joan-of-arc/fig_ladvenu.webp',
    },
    endings: {
      truth: '/art/joan-of-arc/ending_truth.webp',
      curved: '/art/joan-of-arc/ending_curved.webp',
      scapegoat: '/art/joan-of-arc/ending_scapegoat.webp',
      sealed: '/art/joan-of-arc/ending_sealed.webp',
      partial: '/art/joan-of-arc/ending_partial.webp',
    },
  },
  'iron-mask': {
    figures: {
      louvois: '/art/iron-mask/fig_louvois.webp',
      rosarges: '/art/iron-mask/fig_rosarges.webp',
      reilh: '/art/iron-mask/fig_reilh.webp',
      dauger: '/art/iron-mask/fig_dauger.webp',
    },
    endings: {
      truth: '/art/iron-mask/ending_truth.webp',
      curved: '/art/iron-mask/ending_curved.webp',
      scapegoat: '/art/iron-mask/ending_scapegoat.webp',
      sealed: '/art/iron-mask/ending_sealed.webp',
      partial: '/art/iron-mask/ending_partial.webp',
    },
  },
  'alexander-cup': {
    figures: {
      alexander: '/art/alexander-cup/fig_alexander.webp',
      cassander: '/art/alexander-cup/fig_cassander.webp',
      medius: '/art/alexander-cup/fig_medius.webp',
      antipater: '/art/alexander-cup/fig_antipater.webp',
    },
    endings: {
      truth: '/art/alexander-cup/ending_truth.webp',
      curved: '/art/alexander-cup/ending_curved.webp',
      scapegoat: '/art/alexander-cup/ending_scapegoat.webp',
      sealed: '/art/alexander-cup/ending_sealed.webp',
      partial: '/art/alexander-cup/ending_partial.webp',
    },
  },
  'knights-templar': {
    figures: {
      'philip-iv': '/art/knights-templar/fig_philip-iv.webp',
      'clement-v': '/art/knights-templar/fig_clement-v.webp',
      imbert: '/art/knights-templar/fig_imbert.webp',
      charnay: '/art/knights-templar/fig_charnay.webp',
    },
    endings: {
      truth: '/art/knights-templar/ending_truth.webp',
      curved: '/art/knights-templar/ending_curved.webp',
      scapegoat: '/art/knights-templar/ending_scapegoat.webp',
      sealed: '/art/knights-templar/ending_sealed.webp',
      partial: '/art/knights-templar/ending_partial.webp',
    },
  },
};
