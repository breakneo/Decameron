/**
 * Nights 6–10 写实油画 WebP 美术静态映射（Phase 3C 独立文件，与 Phase 3B 零冲突）
 * 覆盖卷宗：kirk-o-field、joan-of-arc、iron-mask、alexander-cup、knights-templar
 * 每卷 20 张（cover + 3 opening + 3×4 portraits + 3 evidence + verdict_bg），共 100 张。
 */
export const CASE_ART_PART2: Record<
  string,
  {
    cover?: string;
    opening?: string[];
    portraits?: Record<string, Record<'calm' | 'nervous' | 'defensive' | 'broken', string>>;
    evidence?: Record<string, string>;
    verdict?: string;
  }
> = {
  'kirk-o-field': {
    cover: '/art/kirk-o-field/cover.webp',
    opening: [
      '/art/kirk-o-field/open_0.webp',
      '/art/kirk-o-field/open_1.webp',
      '/art/kirk-o-field/open_2.webp',
    ],
    portraits: {
      paris: {
        calm: '/art/kirk-o-field/paris_calm.webp',
        nervous: '/art/kirk-o-field/paris_nervous.webp',
        defensive: '/art/kirk-o-field/paris_defensive.webp',
        broken: '/art/kirk-o-field/paris_broken.webp',
      },
      steward: {
        calm: '/art/kirk-o-field/steward_calm.webp',
        nervous: '/art/kirk-o-field/steward_nervous.webp',
        defensive: '/art/kirk-o-field/steward_defensive.webp',
        broken: '/art/kirk-o-field/steward_broken.webp',
      },
      nelson: {
        calm: '/art/kirk-o-field/nelson_calm.webp',
        nervous: '/art/kirk-o-field/nelson_nervous.webp',
        defensive: '/art/kirk-o-field/nelson_defensive.webp',
        broken: '/art/kirk-o-field/nelson_broken.webp',
      },
    },
    evidence: {
      'ev-cord': '/art/kirk-o-field/ev-cord.webp',
      'ev-ledger': '/art/kirk-o-field/ev-ledger.webp',
      'ev-letter': '/art/kirk-o-field/ev-letter.webp',
    },
    verdict: '/art/kirk-o-field/verdict_bg.webp',
  },
  'joan-of-arc': {
    cover: '/art/joan-of-arc/cover.webp',
    opening: [
      '/art/joan-of-arc/open_0.webp',
      '/art/joan-of-arc/open_1.webp',
      '/art/joan-of-arc/open_2.webp',
    ],
    portraits: {
      cauchon: {
        calm: '/art/joan-of-arc/cauchon_calm.webp',
        nervous: '/art/joan-of-arc/cauchon_nervous.webp',
        defensive: '/art/joan-of-arc/cauchon_defensive.webp',
        broken: '/art/joan-of-arc/cauchon_broken.webp',
      },
      manchon: {
        calm: '/art/joan-of-arc/manchon_calm.webp',
        nervous: '/art/joan-of-arc/manchon_nervous.webp',
        defensive: '/art/joan-of-arc/manchon_defensive.webp',
        broken: '/art/joan-of-arc/manchon_broken.webp',
      },
      massieu: {
        calm: '/art/joan-of-arc/massieu_calm.webp',
        nervous: '/art/joan-of-arc/massieu_nervous.webp',
        defensive: '/art/joan-of-arc/massieu_defensive.webp',
        broken: '/art/joan-of-arc/massieu_broken.webp',
      },
    },
    evidence: {
      'ev-abjuration': '/art/joan-of-arc/ev-abjuration.webp',
      'ev-gownlog': '/art/joan-of-arc/ev-gownlog.webp',
      'ev-boltnote': '/art/joan-of-arc/ev-boltnote.webp',
    },
    verdict: '/art/joan-of-arc/verdict_bg.webp',
  },
  'iron-mask': {
    cover: '/art/iron-mask/cover.webp',
    opening: [
      '/art/iron-mask/open_0.webp',
      '/art/iron-mask/open_1.webp',
      '/art/iron-mask/open_2.webp',
    ],
    portraits: {
      saintmars: {
        calm: '/art/iron-mask/saintmars_calm.webp',
        nervous: '/art/iron-mask/saintmars_nervous.webp',
        defensive: '/art/iron-mask/saintmars_defensive.webp',
        broken: '/art/iron-mask/saintmars_broken.webp',
      },
      dujunca: {
        calm: '/art/iron-mask/dujunca_calm.webp',
        nervous: '/art/iron-mask/dujunca_nervous.webp',
        defensive: '/art/iron-mask/dujunca_defensive.webp',
        broken: '/art/iron-mask/dujunca_broken.webp',
      },
      giraut: {
        calm: '/art/iron-mask/giraut_calm.webp',
        nervous: '/art/iron-mask/giraut_nervous.webp',
        defensive: '/art/iron-mask/giraut_defensive.webp',
        broken: '/art/iron-mask/giraut_broken.webp',
      },
    },
    evidence: {
      'ev-journal': '/art/iron-mask/ev-journal.webp',
      'ev-dispatch': '/art/iron-mask/ev-dispatch.webp',
      'ev-register': '/art/iron-mask/ev-register.webp',
    },
    verdict: '/art/iron-mask/verdict_bg.webp',
  },
  'alexander-cup': {
    cover: '/art/alexander-cup/cover.webp',
    opening: [
      '/art/alexander-cup/open_0.webp',
      '/art/alexander-cup/open_1.webp',
      '/art/alexander-cup/open_2.webp',
    ],
    portraits: {
      iollas: {
        calm: '/art/alexander-cup/iollas_calm.webp',
        nervous: '/art/alexander-cup/iollas_nervous.webp',
        defensive: '/art/alexander-cup/iollas_defensive.webp',
        broken: '/art/alexander-cup/iollas_broken.webp',
      },
      perdiccas: {
        calm: '/art/alexander-cup/perdiccas_calm.webp',
        nervous: '/art/alexander-cup/perdiccas_nervous.webp',
        defensive: '/art/alexander-cup/perdiccas_defensive.webp',
        broken: '/art/alexander-cup/perdiccas_broken.webp',
      },
      philip: {
        calm: '/art/alexander-cup/philip_calm.webp',
        nervous: '/art/alexander-cup/philip_nervous.webp',
        defensive: '/art/alexander-cup/philip_defensive.webp',
        broken: '/art/alexander-cup/philip_broken.webp',
      },
    },
    evidence: {
      'ev-cup': '/art/alexander-cup/ev-cup.webp',
      'ev-diary': '/art/alexander-cup/ev-diary.webp',
      'ev-phial': '/art/alexander-cup/ev-phial.webp',
    },
    verdict: '/art/alexander-cup/verdict_bg.webp',
  },
  'knights-templar': {
    cover: '/art/knights-templar/cover.webp',
    opening: [
      '/art/knights-templar/open_0.webp',
      '/art/knights-templar/open_1.webp',
      '/art/knights-templar/open_2.webp',
    ],
    portraits: {
      molay: {
        calm: '/art/knights-templar/molay_calm.webp',
        nervous: '/art/knights-templar/molay_nervous.webp',
        defensive: '/art/knights-templar/molay_defensive.webp',
        broken: '/art/knights-templar/molay_broken.webp',
      },
      nogaret: {
        calm: '/art/knights-templar/nogaret_calm.webp',
        nervous: '/art/knights-templar/nogaret_nervous.webp',
        defensive: '/art/knights-templar/nogaret_defensive.webp',
        broken: '/art/knights-templar/nogaret_broken.webp',
      },
      floyran: {
        calm: '/art/knights-templar/floyran_calm.webp',
        nervous: '/art/knights-templar/floyran_nervous.webp',
        defensive: '/art/knights-templar/floyran_defensive.webp',
        broken: '/art/knights-templar/floyran_broken.webp',
      },
    },
    evidence: {
      'ev-chinon': '/art/knights-templar/ev-chinon.webp',
      'ev-manifest': '/art/knights-templar/ev-manifest.webp',
      'ev-orders': '/art/knights-templar/ev-orders.webp',
    },
    verdict: '/art/knights-templar/verdict_bg.webp',
  },
};
