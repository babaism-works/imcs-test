"use strict";

// Phase 2-2 preview values. Notice and document bodies belong to later phases.
const portalShared = {
  project: "REVERB",
  status: "正常",
  menu: [
    { label: "ホーム", page: "dashboard" },
    { label: "職員名簿", page: "directory" },
    { label: "内部通知", page: "notices" },
    { label: "内部メール", page: "mail" },
    { label: "研究資料", page: "documents" },
    { label: "アーカイブ", page: "archive" },
    { label: "個人領域" },
    { label: "設定" },
    { label: "ログアウト", logout: true }
  ]
};

const portalStaff = [
  { id: "IMCS-D001", name: "藤堂 修一", birth: "1966/02/14", joined: "2008年（創設）", department: "研究所長室", role: "研究所長", specialty: "神経科学・研究統括" },
  { id: "IMCS-R008", name: "真壁 慎一", birth: "1986/06/23", joined: "2012年", department: "記憶情報研究部", role: "研究部門責任者", specialty: "記憶再構成・認知情報処理", assignment: "研究部門" },
  { id: "IMCS-R004", name: "佐伯 理人", birth: "1982/11/08", joined: "2010年", department: "認知科学研究部", role: "主任研究員", specialty: "認知科学・記憶モデル", assignment: "認知科学部門" },
  { id: "IMCS-T015", name: "高瀬 直人", birth: "1989/03/12", joined: "2015年", department: "情報システム技術部", role: "主任研究員", specialty: "情報工学・データ統合", assignment: "情報解析部門" },
  { id: "IMCS-R024", name: "小野寺 紗季", reading: "おのでら さき", birth: "1992/07/21", joined: "2018年", department: "認知科学研究部", role: "研究員", specialty: "情動情報・心理評価", assignment: "心理評価部門" },
  { id: "IMCS-A011", name: "久世 玲子", birth: "1978/09/16", joined: "2013年", department: "研究管理部", role: "部長", specialty: "研究倫理・情報管理" }
];

const portalNotices = [
  { id: "NOTICE-01", date: "2024-06-20", title: "外部評価会に伴う施設利用について", sender: "研究管理部",
    body: "6月22日にREVERBプロジェクトの外部評価会を実施します。当日は外部参加者が来所するため、評価室および関連施設の利用を一部制限します。関係職員は事前に評価環境の確認を行ってください。" },
  { id: "NOTICE-02", date: "2024-06-17", title: "定期メンテナンスのお知らせ", sender: "情報システム技術部",
    body: "6月19日18時より、職員専用ポータルおよび研究資料管理システムの定期メンテナンスを実施します。作業中は一部機能をご利用いただけない場合があります。研究データの保存を事前にお願いいたします。" },
  { id: "NOTICE-03", date: "2024-06-10", title: "研究倫理研修について", sender: "研究管理部",
    body: "今年度の研究倫理研修を実施します。研究参加者の個人情報管理、同意取得、研究結果の取り扱いについて、各職員は改めて確認してください。研究成果の有用性と参加者の安全性は、それぞれ独立して評価する必要があります。" },
  { id: "NOTICE-04", date: "2024-04-01", title: "新年度の研究体制について", sender: "研究所長室",
    body: "新年度を迎えるにあたり、各研究部門の連携を一層強化します。REVERBプロジェクトについては引き続き部門横断型の研究体制を維持します。記憶を理解し、人間の可能性を広げるという研究理念のもと、誠実な研究活動をお願いいたします。" }
];
