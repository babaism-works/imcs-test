"use strict";

const technicalReaders = ["IMCS-T015"];
const evaluationReaders = ["IMCS-R024"];
const commonReaders = [...technicalReaders, ...evaluationReaders];

// Dates, authors and text below are fixtures for the portal, not story records.
// Phase 2 fixtures kept for development reference only.
const temporaryPortalDocuments = [
  { id: "TMP-DOC-01", title: "旧形式データ移行資料", category: "技術資料", author: "高瀬 直人", created: "2024-06-14", department: "情報システム技術部", readers: technicalReaders,
    summary: "移行作業に用いる確認項目の一覧。", body: "移行前に対象データを一覧にまとめてください。\n検証結果はチェック欄に記入します。", keywords: ["移行", "旧形式"], related: ["TMP-ARC-05"] },
  { id: "TMP-DOC-02", title: "REVERB保守作業記録", category: "技術資料", author: "高瀬 直人", created: "2024-06-19", department: "情報システム技術部", readers: technicalReaders,
    summary: "保守作業の記入様式。", body: "確認した項目と作業担当者を記録します。\n対応が必要な項目は、別欄に整理してください。", keywords: ["保守", "点検"] },
  { id: "TMP-DOC-03", title: "データ整合性検証手順書", category: "手順書", author: "高瀬 直人", created: "2024-06-17", department: "情報システム技術部", readers: technicalReaders,
    summary: "検証の準備と結果記入に関する手順。", body: "比較するデータの識別子を控え、使用する版を確認します。\n照合後は担当者間で結果を確認してください。", keywords: ["整合性", "照合"] },
  { id: "TMP-DOC-04", title: "記憶回復事例の心理評価", category: "評価資料", author: "小野寺 紗季", created: "2024-06-12", department: "認知科学研究部", readers: evaluationReaders,
    summary: "心理評価の確認項目を整理するための様式。", body: "聞き取りの記録と評価者の所見は欄を分けて記入します。\n判断を保留した項目には理由を付記してください。", keywords: ["心理評価", "回復"], related: ["TMP-DOC-07"] },
  { id: "TMP-DOC-05", title: "情動情報の評価基準", category: "評価資料", author: "小野寺 紗季", created: "2024-06-13", department: "認知科学研究部", readers: evaluationReaders,
    summary: "情動情報を確認する際の評価項目。", body: "評価根拠として参照した記録を明記してください。\n担当者間で差がある場合は確認事項として残します。", keywords: ["情動", "評価基準"] },
  { id: "TMP-DOC-06", title: "記憶再構成後の心理的影響について", category: "報告書", author: "小野寺 紗季", created: "2024-06-18", department: "認知科学研究部", readers: evaluationReaders,
    summary: "記録の作成に用いる確認欄。", body: "参加者からの聞き取り後に確認項目を記録します。\n追加の確認が必要な場合は、担当者間で共有してください。", keywords: ["心理的影響", "聞き取り"] },
  { id: "TMP-DOC-07", title: "研究参加者情報の取り扱い指針", category: "研究倫理資料", author: "研究管理部", created: "2024-06-10", department: "研究管理部", readers: commonReaders, classification: "INTERNAL",
    summary: "参加者情報の記録と共有に関する一般的な確認事項。", body: "研究参加者の情報は、業務に必要な範囲で取り扱います。\n共有範囲に迷う場合は研究管理部に確認してください。", keywords: ["研究倫理", "共有"] },
  { id: "TMP-ARC-01", title: "研究報告の保管目録", kind: "archive", category: "過去の研究報告", author: "研究管理部", created: "2022-12-20", department: "研究管理部", readers: commonReaders, classification: "INTERNAL",
    summary: "過年度報告書の保管項目。", body: "報告書の管理番号と保存先を確認してください。", keywords: ["目録", "研究報告"] },
  { id: "TMP-ARC-02", title: "プロジェクト資料の保管票", kind: "archive", category: "研究プロジェクト記録", author: "研究管理部", created: "2023-12-15", department: "研究管理部", readers: commonReaders, classification: "INTERNAL",
    summary: "研究プロジェクトの資料保管用の様式。", body: "資料名、版、保管担当を記入します。", keywords: ["プロジェクト", "保管"] },
  { id: "TMP-ARC-03", title: "保守記録の保存チェック表", kind: "archive", category: "技術・保守記録", author: "情報システム技術部", created: "2023-11-22", department: "情報システム技術部", readers: technicalReaders,
    summary: "保守記録を保管するための確認手順。", body: "記録を移す前にファイルの管理番号と点検欄を確認してください。", keywords: ["点検", "保守"] },
  { id: "TMP-ARC-04", title: "研究管理記録の整理票", kind: "archive", category: "研究管理記録", author: "研究管理部", created: "2022-10-04", department: "研究管理部", readers: commonReaders, classification: "INTERNAL",
    summary: "研究管理書類の確認用の目録。", body: "保管期限と確認担当を記入します。", keywords: ["研究管理", "整理"] },
  { id: "TMP-ARC-05", title: "旧形式ファイル保管索引", kind: "archive", category: "旧形式データ", author: "情報システム技術部", created: "2023-09-05", department: "情報システム技術部", readers: technicalReaders,
    summary: "移行対象ファイルを確認するための索引。", body: "元の形式と移行先の識別子を分けて記録します。", keywords: ["索引", "移行"], related: ["TMP-DOC-01"] }
].map((record) => ({
  kind: "documents", classification: "RESTRICTED", updated: null,
  related: [], attachments: [], releaseCondition: null, unlistedPolicy: "hidden",
  temporary: true, ...record
}));

const formalPortalDocuments = [
  {
    id: "INT-01",
    title: "REVERB研究体制および内部資料の取り扱いについて",
    category: "研究管理",
    author: "研究管理部",
    department: "研究管理部",
    created: "2024-04-01",
    readers: commonReaders,
    sections: [
      {
        heading: "1. 研究体制",
        text: `REVERB研究プロジェクトは、複数の専門領域による共同研究として実施されています。

研究所長室の統括のもと、各担当部門は以下の役割を担います。`,
        table: [
          [
            "担当区分",
            "主な業務"
          ],
          [
            "研究部門",
            "記憶情報の取得・再構成"
          ],
          [
            "情報解析部門",
            "データ統合・システム運用"
          ],
          [
            "認知科学部門",
            "記憶構造・時間的連続性の評価"
          ],
          [
            "心理評価部門",
            "情動情報・心理的影響の評価"
          ]
        ]
      },
      {
        heading: "2. 研究記録の管理",
        text: `各担当部門が作成した研究記録は、原則として職員専用ポータルを通じて管理します。

研究参加者に関する情報および未公開の研究成果については、閲覧範囲を必要な担当者に限定してください。`
      },
      {
        heading: "3. 研究結果の評価",
        text: `再構成された記録については、単一の評価項目のみを根拠として結論を導かず、各担当部門の評価結果を総合的に確認してください。

特に、記録上の整合性と、研究参加者本人による認識が一致しない場合については、いずれか一方を直ちに誤りと判断しないよう留意してください。`
      },
      {
        heading: "4. 外部への情報提供",
        text: `研究成果の外部公開にあたっては、研究管理部による確認を経た資料を使用してください。

内部評価資料と公開資料では、記載される情報の範囲が異なる場合があります。

研究管理部`
      }
    ]
  },
  {
    id: "INT-03",
    title: "再構成記録の整合性に関する技術調査報告",
    category: "技術資料",
    author: "高瀬 直人",
    department: "情報システム技術部",
    created: "2024-06-14",
    updated: "2024-06-17",
    readers: technicalReaders,
    sections: [
      {
        heading: "1. 調査概要",
        text: `REVERBによる記憶情報の再構成過程において、取得元の記録からは説明できない補完情報が生成される事例が確認されている。

本調査では、当該事例についてシステムおよびデータ処理上の異常の有無を確認した。`
      },
      {
        heading: "2. 調査結果",
        table: [
          [
            "調査項目",
            "結果"
          ],
          [
            "入力データの破損",
            "異常なし"
          ],
          [
            "記録形式の変換処理",
            "異常なし"
          ],
          [
            "データ参照先の誤り",
            "異常なし"
          ],
          [
            "処理順序・時系列",
            "異常なし"
          ],
          [
            "補完情報の生成元",
            "特定に至らず"
          ]
        ]
      },
      {
        heading: "3. 所見",
        text: `現時点で、再構成処理の異常を直接示す技術的な証拠は確認されていない。

ただし、生成された補完情報の一部については、既知の入力記録との対応関係を確認できなかった。

これらの情報は再構成結果全体の整合性を損なうものではなく、むしろ一部の記録間に存在していた不整合を解消する方向に作用している。`
      },
      {
        heading: "4. 今後の対応",
        text: `補完情報の妥当性については、情報システム技術部のみで判断することは困難である。

認知科学部門および心理評価部門による評価結果と併せて、継続調査を行う。`
      },
      {
        heading: "追記：2024/06/17 高瀬",
        text: `同一の入力条件による追加検証を実施したが、補完情報の生成元について新たな知見は得られなかった。

処理結果に矛盾がないことと、その結果が正しいことは、別の問題として扱う必要がある。`
      }
    ]
  },
  {
    id: "INT-04",
    related: ["INT-06"],
    title: "旧形式研究データ移行作業 完了報告書",
    kind: "archive",
    category: "旧形式データ",
    author: "高瀬 直人",
    department: "情報システム技術部",
    created: "2023-12-22",
    readers: technicalReaders,
    sections: [
      {
        heading: "1. 作業概要",
        text: `REVERBの開発初期から蓄積されてきた研究記録について、現行システムへの移行および保存形式の整理を実施した。

作業期間：2023年10月2日～12月15日`
      },
      {
        heading: "2. 作業結果",
        table: [
          [
            "対象",
            "処理結果"
          ],
          [
            "初期研究データ",
            "移行完了"
          ],
          [
            "研究評価記録",
            "移行完了"
          ],
          [
            "システム運用記録",
            "移行完了"
          ],
          [
            "旧形式の添付資料",
            "変換・移行完了"
          ],
          [
            "個人作業領域",
            "一部を原形式で保存"
          ]
        ]
      },
      {
        heading: "3. 原形式での保存対象",
        text: "一部の個人作業領域については、ファイル間の参照関係および作成当時の記録状態を維持するため、現行システムへの移行対象から除外した。"
      },
      {
        tableTitle: "保存対象領域",
        table: [
          [
            "項目",
            "登録内容"
          ],
          [
            "領域識別子",
            "ASAKURA_Y"
          ],
          [
            "旧利用者",
            "朝倉 悠介"
          ],
          [
            "旧所属",
            "記憶情報研究部"
          ],
          [
            "利用終了日",
            "2020/09/30"
          ],
          [
            "保存方式",
            "原形式・読み取り専用"
          ],
          [
            "管理状態",
            "保存継続"
          ]
        ],
        textAfter: "当該領域については、退職時の引き継ぎ資料に基づき、独立した保存領域として管理を継続する。"
      },
      {
        heading: "4. 残存課題",
        text: `保存領域内の一部ファイルについて、関連する研究記録との対応関係を確認できていない。

ただし、現行システムの運用に直接影響するものではないため、本移行作業における追加対応は不要と判断した。

必要に応じて、旧領域の引き継ぎ資料を参照すること。`
      }
    ]
  },
  {
    id: "INT-05",
    title: "記憶再構成後の心理的変化に関する経過観察報告",
    category: "評価資料",
    author: "小野寺 紗季",
    department: "認知科学研究部",
    created: "2019-11-28",
    readers: evaluationReaders,
    eyebrow: "INTERNAL PSYCHOLOGICAL ASSESSMENT",
    subject: "研究参加者 P-019",
    identification: "非掲載",
    mailReference: "内部研究資料",
    sections: [
      {
        heading: "1. 観察概要",
        text: `研究参加者P-019は、故人となった家族に関する記憶の一部を想起できないことについて、継続的な心理的負担を訴えていた。

特に、最後に交わした会話の内容を思い出せないことに対し、強い後悔を示していた。

本報告は、REVERBによる記憶再構成の評価に参加した後の心理的変化について記録するものである。`
      },
      {
        heading: "2. 再構成後の変化",
        text: `再構成記録の提示後、参加者は家族との会話の一部を思い出したと報告した。

参加者の説明によれば、会話の詳細は依然として不明瞭であるものの、相手の表情および会話時の感情については、明確な認識が得られたとのことであった。`
      },
      {
        heading: "3. 心理評価結果",
        table: [
          [
            "評価項目",
            "再構成前",
            "経過観察時"
          ],
          [
            "記憶に対する不安",
            "強い",
            "軽減"
          ],
          [
            "過去の出来事への後悔",
            "強い",
            "軽減"
          ],
          [
            "記憶に対する確信",
            "低い",
            "上昇"
          ],
          [
            "日常生活への心理的負担",
            "あり",
            "軽減"
          ],
          [
            "想起内容の客観的裏付け",
            "不十分",
            "不十分"
          ]
        ]
      },
      {
        heading: "4. 面談記録抜粋",
        turns: [
          {
            speaker: "心理評価担当者",
            text: "思い出された内容について、どのように感じていますか。"
          },
          {
            speaker: "研究参加者 P-019",
            text: `全部を思い出せたわけではないんです。

でも、最後にどんな顔をしていたのかは、分かるような気がします。`
          },
          {
            speaker: "心理評価担当者",
            text: "その記憶が、実際の出来事と異なる可能性についてはどう思われますか。"
          },
          {
            speaker: "研究参加者 P-019",
            text: `そうかもしれません。

でも、前よりも、あの人のことを思い出すのが怖くなくなりました。`
          }
        ]
      },
      {
        heading: "5. 評価上の留意事項",
        text: `参加者の心理状態には改善傾向が認められる。

一方で、想起された内容について、実際の出来事との一致を確認するための十分な資料は得られていない。

したがって、本事例を記憶の正確な回復として評価することはできない。

心理的な改善と記憶の正確性については、独立した評価項目として取り扱う必要がある。`
      },
      {
        heading: "6. 今後の対応",
        text: `参加者本人の意向を尊重しながら、心理状態の経過観察を継続する。

現時点では、想起された内容の正誤について新たな判断を提示することは控える。

認知科学研究部　心理評価担当

小野寺 紗季`
      }
    ]
  },
  {
    id: "INT-06",
    title: "旧作業領域の保存・引き継ぎについて",
    kind: "archive",
    category: "旧形式データ",
    author: "高瀬 直人",
    authorLabel: "記録担当",
    department: "情報システム技術部",
    created: "2020-09-30",
    updated: "2023-12-22",
    updatedLabel: "追記日",
    readers: technicalReaders,
    eyebrow: "LEGACY ARCHIVE / HANDOVER RECORD",
    relatedLinks: [{ label: "旧作業領域 ASAKURA_Y", description: "保存領域の閲覧", href: "../legacy/" }],
    sections: [
      {
        heading: "1. 保存対象",
        text: "退職に伴い、記憶情報研究部・朝倉悠介の個人作業領域について、保存および引き継ぎ処理を実施した。",
        table: [
          ["項目", "登録内容"],
          ["領域識別子", "ASAKURA_Y"],
          ["旧利用者", "朝倉 悠介"],
          ["保存日", "2020/09/30"],
          ["保存方式", "原形式"],
          ["閲覧方式", "読み取り専用"]
        ]
      },
      {
        heading: "2. 保存方針",
        text: "当該領域には、研究資料の作成過程における記録、個人作業用のメモおよび関連ファイルが含まれる。\n\nファイルの作成日時および保存時点での構成を維持するため、内容の再整理は行わず、領域全体を保存する。"
      },
      {
        heading: "3. 閲覧時の留意事項",
        text: "保存領域内には、正式な研究報告として承認されていない資料も含まれる。\n\n閲覧にあたっては、個人の所見と研究所としての公式見解を区別すること。"
      },
      {
        heading: "4. 旧領域の解除情報",
        text: "保存時の解除コードは、旧利用者が使用していたものを引き継ぐ。\n\n解除コードの確認方法については、本人から提供された以下の引き継ぎメモを参照すること。"
      },
      {
        heading: "添付：本人記入欄",
        quote: `解除コードは、以前使用していたものから変更していません。

『日々の断片』に載せた、2017年の海辺の写真を参照してください。

撮影日とコマ番号を続けたものです。

撮影日は西暦から8桁、コマ番号は写真に記載した3桁です。

朝倉`
      },
      {
        heading: "5. 参考情報",
        text: "旧利用者から提供された参照先：\n\n日々の断片\n\n朝倉悠介 / 個人ブログ"
      },
      {
        heading: "2023.12.22 追記",
        text: "旧形式研究データの移行作業に伴い、当該領域の保存状態を確認した。\n\n保存時点の構成および解除方式を維持し、現行システムとは独立した読み取り専用領域として管理を継続する。\n\n高瀬"
      }
    ]
  }
].map((record) => ({
  kind: "documents", classification: "INTERNAL", classificationLabel: "所内限り",
  related: [], attachments: [], ...record
}));

const portalInitialDocuments = {
  "IMCS-T015": ["INT-03", "INT-04", "INT-01"],
  "IMCS-R024": ["INT-05", "INT-01"]
};

function visiblePortalDocuments(account) {
  return formalPortalDocuments.filter((record) => record.readers.includes(account));
}

function portalDocumentLink(record) {
  return `../${record.kind}/?id=${encodeURIComponent(record.id)}`;
}

const fallbackDocumentHistory = new Map();

function portalDocumentHistory(account) {
  if (fallbackDocumentHistory.has(account)) return fallbackDocumentHistory.get(account);
  return portalStringList(readPortalJSON(portalKey("document-history:" + account)));
}

function recordPortalDocumentView(account, id) {
  const history = [id, ...portalDocumentHistory(account).filter((previous) => previous !== id)].slice(0, 30);
  try {
    writePortalStorage(portalKey("document-history:" + account), JSON.stringify(history));
    fallbackDocumentHistory.delete(account);
  } catch {
    fallbackDocumentHistory.set(account, history);
  }
}

function recentPortalDocuments(account) {
  const available = new Map(visiblePortalDocuments(account).map((record) => [record.id, record]));
  const ids = new Set([...portalDocumentHistory(account), ...(portalInitialDocuments[account] ?? [])]);
  return [...ids].map((id) => available.get(id)).filter(Boolean).slice(0, 3);
}
