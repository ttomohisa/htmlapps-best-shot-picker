(() => {
  'use strict';
  const APP_CONFIG = window.StandaloneAssets.manifest.app;
  const Core = window.BestShotCore;
  const Groups = window.BestShotGrouping;
  const Quality = window.BestShotQuality;
  const Similarity = window.BestShotSimilarity;
  const FaceGeometry = window.BestShotFaceGeometry;
  const $ = selector => document.querySelector(selector);
  const translations = {
    en: {
      buildInfo:'About this app',appVersion:'Version',appLicense:'App license',builtAt:'Built',lead:'Compare similar photos and save the ones you keep in a ZIP.',localBadge:'Fully local processing',photos:'Photos',photosHint:'Open any photo for a closer look.',add:'Add photos',fileFallback:'Choose from files',clear:'Start over',dropTitle:'Drop your photos here',formats:'JPEG · PNG · still WebP',folder:'Choose a folder',compare:'Compare',compareHint:'Choose photos A and B, then look closer.',compareEmpty:'Add a photo to start comparing.',activePhoto:'Active comparison photo',zoom:'Zoom',fit:'Fit',previous:'Previous',next:'Next',enlarge:'Open large',keyboardHint:'← → Browse the active photo · Enter Keep / unkeep · Esc Close',save:'Save',saveEmpty:'Choose photos to keep before saving.',outputFilename:'ZIP filename',metadataNote:'Original files are preserved, including any location and other metadata. Check this before sharing.',exportLimit:'Save one ZIP, or choose smaller independent ZIPs. Check each download before continuing.',download:'Save originals as ZIP',cancel:'Cancel',retry:'Retry unfinished photos',navigation:'App navigation',keep:'Keep',kept:'Kept',unkeep:'Unkeep',view:'View photo',undo:'Undo',selectionChanged:'Selection updated',selected:'kept',loaded:'photos',failed:'unfinished',loading:'Reading photos',cancelled:'Cancelled. Finished photos and your choices are still here.',readFinished:'Photos are ready.',unsupported:'Use JPEG, PNG, or still WebP.',invalid:'Could not decode this image. Try another file.',animated:'Animated images are not supported.',emptyFile:'Skipped empty files. Choose another photo.',largeImage:'This image exceeds the safe decode limit (100 megapixels or 32,768 pixels per side).',loadCancelled:'Not read. Retry to continue.',exporting:'Preparing ZIP',exportDone:'ZIP ready. Download started; check your browser’s downloads.',exportFailed:'Could not create the ZIP. Your choices are safe. Try a smaller selection, then save again.',zipLimit:'This selection exceeds the single ZIP limit. Choose fewer or smaller files and try again.',exportCancelled:'ZIP cancelled. Your choices are unchanged.',clearTitle:'Start a new selection?',clearMessage:'Photos and choices in this session will be cleared. Original files on your device will not change.',clearAction:'Start over',confirmTitle:'Confirm',confirmAction:'Continue',close:'Close',helpTitle:'How to use & notes',helpBasicsTitle:'Choose your favorites',helpStep1:'Add JPEG, PNG, or still WebP photos. You can add more without losing your choices.',helpStep2:'Compare A and B (switch between them on a phone). Choose Keep on any photos you want to save.',helpStep3:'In Save, check the photos and filename, then download the ZIP.',helpCompareTitle:'Closer inspection & keyboard',helpCompare:"Use Fit or 100% / 200% / 400% to inspect details. On the page: ← / → browse photos, Enter toggles Keep, Esc closes dialogs. Focused controls keep their usual actions.",helpPrivacyTitle:'Your photos stay with you',helpPrivacy:"Photos stay in this browser and are not uploaded. ZIPs preserve the original files without changing or re-encoding them.",helpLimitsTitle:'Supported files & limits',helpLimits:"JPEG, PNG and still WebP only. Large images or ZIPs may exhaust memory; use fewer files or smaller ZIPs. If the self-extracting HTML cannot open, use the readable HTML.",helpSessionTitle:'This is a temporary session',helpSession:"Reloading, closing this page or starting over clears photos and choices, with no recovery. Save before leaving."
    },
    ja: {
      buildInfo:'アプリ情報',appVersion:'バージョン',appLicense:'ライセンス',builtAt:'生成日時',lead:'似た写真を見比べて、残したい写真だけをZIPに保存できます。',localBadge:'完全ローカル処理',photos:'写真',photosHint:'写真を開くと、大きく確認できます。',add:'写真を追加',fileFallback:'ファイルから選択',clear:'最初から',dropTitle:'ここに写真をドロップ',formats:'JPEG・PNG・静止画WebP',folder:'フォルダーを選択',compare:'比較',compareHint:'AとBの写真を選んで、細部を確認。',compareEmpty:'写真を追加すると比較できます。',activePhoto:'操作する比較写真',zoom:'拡大',fit:'全体',previous:'前へ',next:'次へ',enlarge:'大きく見る',keyboardHint:'← → 操作中の写真を移動・Enter 残す／解除・Esc 閉じる',save:'保存',saveEmpty:'残す写真を選んでください。',outputFilename:'ZIPファイル名',metadataNote:'元ファイルのまま保存するため、位置情報などのメタデータも残ります。共有前にご確認ください。',exportLimit:'1つのZIP、または小分けのZIPを保存できます。各ダウンロードの保存先を確認してから進んでください。',download:'元画像をZIPで保存',cancel:'中止',retry:'未完了の写真を再試行',navigation:'アプリ内の移動',keep:'残す',kept:'選択済み',unkeep:'解除',view:'写真を見る',undo:'元に戻す',selectionChanged:'選択を変更しました',selected:'枚選択',loaded:'枚',failed:'件未完了',loading:'写真を読み込み中',cancelled:'中止しました。読み込み済みの写真と選択は残っています。',readFinished:'写真を読み込みました。',unsupported:'JPEG・PNG・静止画WebPを選んでください。',invalid:'画像を読み込めませんでした。別のファイルでお試しください。',animated:'アニメーション画像には対応していません。',emptyFile:'空のファイルは追加できません。別の写真を選んでください。',largeImage:'安全な読み込み上限（1億画素・一辺32,768px）を超えています。',loadCancelled:'未読込です。再試行で続けられます。',exporting:'ZIPを作成中',exportDone:'ZIPを作成し、ダウンロードを開始しました。ブラウザーの保存状況をご確認ください。',exportFailed:'ZIPを作成できませんでした。選択は残っています。枚数を減らして再度保存してください。',zipLimit:'1つのZIPで扱える容量を超えています。選択枚数や容量を減らしてください。',exportCancelled:'ZIP作成を中止しました。選択は変更されていません。',clearTitle:'最初から始めますか？',clearMessage:'この画面の写真と選択をすべてクリアします。端末の元ファイルは変更しません。',clearAction:'最初から始める',confirmTitle:'確認',confirmAction:'続ける',close:'閉じる',helpTitle:'使い方と注意事項',helpBasicsTitle:'お気に入りを選ぶ',helpStep1:'JPEG・PNG・静止画WebPの写真を追加します。あとから追加しても選択は残ります。',helpStep2:'AとBの写真を見比べて「残す」を選びます。スマホではA／Bを切り替えます。',helpStep3:'「保存」で写真とファイル名を確認し、ZIPをダウンロードします。',helpCompareTitle:'拡大とキーボード',helpCompare:"「全体」または100%・200%・400%で確認できます。ページ上では←／→で写真移動、Enterで「残す／解除」、Escで閉じます。入力欄やボタンでは通常の操作が優先されます。",helpPrivacyTitle:'写真はブラウザーの中だけ',helpPrivacy:"写真はブラウザー内だけで処理し、送信しません。ZIPは元ファイルを変更・再圧縮せずに保存します。",helpLimitsTitle:'対応形式と制限',helpLimits:"JPEG・PNG・静止画WebPに対応。大容量の画像やZIPはメモリ不足になる場合があります。枚数や容量を減らしてください。自己展開版が開かない場合は通常版をご利用ください。",helpSessionTitle:'作業内容は一時的です',helpSession:"再読み込み・ページを閉じる・「最初から」で写真と選択は消え、復元できません。終了前に保存してください。"
    }
  };
  Object.assign(translations.en,{"groupView": "Photo groups", "allPhotos": "All photos", "organize": "Organize", "analyze": "Analyze again", "groupNote": "Groups suggest photos to compare. They never choose what to keep. Similar photos may remain separate.", "automatic": "Automatic", "manual": "Manual", "single": "Single", "group": "Group", "reviewed": "Reviewed", "notReviewed": "Not reviewed", "identical": "Identical files", "pending": "Not analyzed", "checked": "Bytes checked", "uniqueSize": "No equal-size candidate", "skippedLarge": "Duplicate check skipped: over 64 MB", "unavailable": "Duplicate check unavailable", "analysisFailedFile": "Duplicate check failed; retry available", "captureOriginal": "EXIF capture", "captureDigitized": "EXIF digitized", "modified": "File modified", "unknownZone": "timezone unknown", "analyzing": "Analyzing", "hashing": "Checking original bytes", "comparing": "Comparing originals", "grouping": "Grouping similar photos", "analysisDone": "Analysis finished. Review groups before keeping photos.", "analysisCancelled": "Analysis cancelled. Photos, groups, and choices are unchanged. Analyze again to continue.", "analysisFailed": "Analysis failed. Your photos and choices are safe; try again.", "regroup": "Reset manual grouping and regroup", "regroupTitle": "Reset manual grouping?", "regroupMessage": "Rebuilding all groups clears manual grouping and review marks. Kept photos and originals will not change. Cancelling analysis preserves the existing groups.", "groupChanged": "Groups updated", "duplicateWarning": "Your selection includes identical originals. All selected copies will be included with unique filenames.", "organizeHint": "Split one photo, move it to another group, or merge whole groups. These actions do not change Keep selections.", "sourceGroup": "Source group", "targetGroup": "Destination group", "photoToMove": "Photo to split or move", "splitPhoto": "Split into a single", "movePhoto": "Move photo", "mergeGroups": "Merge groups", "toggleReviewed": "Toggle reviewed", "helpGroups": "Use Organize to split, move or merge groups."});
  Object.assign(translations.ja,{"groupView": "写真のグループ", "allPhotos": "すべての写真", "organize": "グループ整理", "analyze": "再解析", "groupNote": "比較する写真の候補をまとめます。残す写真は自動で選びません。似た写真も別の組に残ることがあります。", "automatic": "自動", "manual": "手動", "single": "単独", "group": "グループ", "reviewed": "確認済み", "notReviewed": "未確認", "identical": "同一バイト", "pending": "未解析", "checked": "バイト確認済み", "uniqueSize": "同サイズ候補なし", "skippedLarge": "重複確認を省略：64 MB超", "unavailable": "重複確認を利用できません", "analysisFailedFile": "重複確認失敗・再試行できます", "captureOriginal": "EXIF撮影日時", "captureDigitized": "EXIFデジタル化日時", "modified": "ファイル更新日時", "unknownZone": "タイムゾーン不明", "analyzing": "解析中", "hashing": "元ファイルを確認中", "comparing": "バイトを照合中", "grouping": "似た写真を整理中", "analysisDone": "解析が終わりました。グループを確認して、残す写真を選んでください。", "analysisCancelled": "解析を中止しました。写真、グループ、選択は変わりません。「再解析」で続けられます。", "analysisFailed": "解析できませんでした。写真と選択は残っています。もう一度お試しください。", "regroup": "手動の分類をリセットして再分類", "regroupTitle": "手動の分類をリセットしますか？", "regroupMessage": "すべてのグループを作り直し、手動の分類と確認済みの印を解除します。残す写真と原本は変わりません。解析を中止すると現在のグループが残ります。", "groupChanged": "グループを変更しました", "duplicateWarning": "同一内容の元ファイルが複数選択されています。選択したコピーはすべて別名でZIPに入ります。", "organizeHint": "写真を単独に分割、別グループへ移動、またはグループ同士を結合できます。「残す」の選択は変わりません。", "sourceGroup": "操作するグループ", "targetGroup": "移動・結合先のグループ", "photoToMove": "分割・移動する写真", "splitPhoto": "単独に分割", "movePhoto": "写真を移動", "mergeGroups": "グループを結合", "toggleReviewed": "確認済みを切り替え", "helpGroups": "「グループ整理」で分割・移動・結合できます。"});
  Object.assign(translations.en,{optionalUnavailable:'This browser cannot run optional photo searches. You can still compare photos, choose Keep, and save originals.',licenseLoading:'Opening bundled license text…',licenseFailed:'License text could not be opened. Try again. Your photos and choices are unchanged.',licenseRetry:'Retry license text'});
  Object.assign(translations.ja,{optionalUnavailable:'このブラウザーでは任意の写真検索を利用できません。通常の比較、「残す」の選択、元画像の保存は使えます。',licenseLoading:'同梱ライセンスを開いています…',licenseFailed:'ライセンスを開けませんでした。再試行してください。写真と選択は変わりません。',licenseRetry:'ライセンスを再試行'});
  Object.assign(translations.en,{zipMode:'Save as',zipSingle:'One ZIP',zipBatches:'Smaller ZIPs, one at a time',zipBatchSize:'Maximum size per ZIP',zipChooseSize:'Choose a size',zipBudgetNote:'This limits each ZIP, not total browser memory. Choose a smaller size if saving fails.',zipPlan:'Review ZIP plan',zipSnapshot:'This plan uses the photos kept when you started it. Later Keep changes apply only to a new plan.',zipPlanLabel:'Planned selection',zipArchives:'ZIP files',zipPrepare:'Prepare this ZIP',zipReady:'ZIP ready. Download it, then check that your browser saved it.',zipRequested:'Download requested. Check the saved file before continuing. This page cannot confirm disk completion.',zipDownload:'Download this ZIP',zipDownloadAgain:'Download this ZIP again',zipDuplicateNote:'Downloading again may create another copy. It does not repeat earlier ZIPs.',zipNext:'Saved; next ZIP',zipFinish:'Saved; finish',zipClose:'End this plan',zipCloseTitle:'End this ZIP plan?',zipCloseMessage:'Check that the current download has finished first. Ending the plan releases its download link. Files already saved and your Keep choices remain.',zipPreviousDownload:'Check that your previous ZIP download has finished before continuing. Its old download link will be released.',zipCancelled:'Preparation stopped. Retry this same ZIP when ready. Earlier ZIPs are not repeated.',zipFailed:'Could not prepare this ZIP. Retry the current ZIP. If it fails again, note the diagnostic code. Your photos and choices are unchanged.',zipTooLarge:'This file cannot fit the chosen ZIP size:',zipTooLargeHelp:'Choose a larger size, adjust Keep, or switch to One ZIP within its limits. The original will not be split.',zipPlanInvalid:'Choose a size and at least one kept photo, then try again.',zipConfirmed:'You confirmed all ZIPs in this plan were saved. Check your downloads before closing this page.',zipPart:'ZIP',zipFiles:'photos',zipBytes:'bytes',helpZipBatches:"Choose a size for smaller ZIPs, then prepare and save one at a time. Check each saved file before continuing. Later Keep changes require a new plan."});
  Object.assign(translations.ja,{zipMode:'保存方法',zipSingle:'1つのZIP',zipBatches:'小分けのZIPを1つずつ',zipBatchSize:'ZIP1つの上限容量',zipChooseSize:'容量を選ぶ',zipBudgetNote:'各ZIPの容量を制限します。ブラウザー全体のメモリ上限ではありません。保存できない場合は小さい容量を選んでください。',zipPlan:'ZIPの内容を確認',zipSnapshot:'この保存セットは開始時の「残す」の選択を使います。あとから変えた選択は、新しい保存セットに反映されます。',zipPlanLabel:'この保存セット',zipArchives:'個のZIP',zipPrepare:'このZIPを準備',zipReady:'ZIPを準備しました。ダウンロード後、ブラウザーで保存できたことを確認してください。',zipRequested:'ダウンロードを開始しました。保存先を確認してから進んでください。この画面では保存完了を確認できません。',zipDownload:'このZIPをダウンロード',zipDownloadAgain:'このZIPを再ダウンロード',zipDuplicateNote:'再ダウンロードすると同じZIPがもう1つ保存される場合があります。前のZIPは繰り返しません。',zipNext:'保存を確認して次のZIPへ',zipFinish:'保存を確認して終了',zipClose:'この保存セットを終了',zipCloseTitle:'保存セットを終了しますか？',zipCloseMessage:'現在のダウンロードが終わったことを先に確認してください。終了するとダウンロード用リンクを解放します。保存済みファイルと「残す」の選択は変わりません。',zipPreviousDownload:'前のZIPのダウンロードが終わったことを確認してから進んでください。以前のダウンロード用リンクを解放します。',zipCancelled:'準備を中止しました。同じZIPから再試行できます。前のZIPは繰り返しません。',zipFailed:'このZIPを準備できませんでした。同じZIPを再試行し、再び失敗した場合は表示された診断コードをご確認ください。写真と選択は変わりません。',zipTooLarge:'選んだZIP容量に収まらないファイル：',zipTooLargeHelp:'容量を大きくするか「残す」を調整するか、上限に収まる範囲で「1つのZIP」に切り替えてください。原本を分割することはありません。',zipPlanInvalid:'容量と「残す」写真を選んで、もう一度お試しください。',zipConfirmed:'この保存セットの全ZIPについて、保存を確認しました。ページを閉じる前に保存先をご確認ください。',zipPart:'ZIP',zipFiles:'枚',zipBytes:'バイト',helpZipBatches:"小分けZIPは容量を選び、1つずつ準備・保存します。保存先で完了を確認してから次へ進んでください。開始後の選択変更には新しい保存セットが必要です。"});
  Object.assign(translations.en,{zipReadFailed:'An original photo could not be read. If it is in cloud storage, download it to this device and select the local file in a separate tab. Keep this page open; your photos and choices are unchanged.',zipBuildFailed:'The originals were read, but the ZIP could not be assembled. Retry this ZIP. To choose fewer photos, end the current plan first if one is active. Your photos and choices are unchanged.',zipLinkFailed:'The ZIP was created, but its download link could not be prepared. Retry this ZIP. Your photos and choices are unchanged.',zipDownloadFailed:'The ZIP download could not be started. Check your browser downloads before retrying to avoid duplicate copies. Your photos and choices are unchanged.',zipReadPosition:'Photo',helpZipRead:"If cloud photos fail to save, download them to your device and select the local files in a separate tab. Keep the original tab open to preserve its choices."});
  Object.assign(translations.ja,{zipReadFailed:'元画像を読み取れませんでした。クラウド上の写真の場合は端末に保存し、別タブで端末内のファイルを選び直してください。このページは閉じずに残してください。写真と選択は変わりません。',zipBuildFailed:'元画像は読み取れましたが、ZIPを組み立てられませんでした。同じZIPを再試行してください。枚数を減らす場合は、小分け保存中なら保存セットを終了してから選択を変更してください。写真と選択は変わりません。',zipLinkFailed:'ZIPは作成できましたが、ダウンロード用リンクを準備できませんでした。同じZIPを再試行してください。写真と選択は変わりません。',zipDownloadFailed:'ZIPのダウンロードを開始できませんでした。重複保存を避けるため、再試行前にブラウザーの保存先をご確認ください。写真と選択は変わりません。',zipReadPosition:'画像',helpZipRead:"クラウド写真で保存に失敗したら、端末へダウンロードして別タブで選び直してください。選択を残すため、元のタブは閉じないでください。"});
  Object.assign(translations.en,{selectionListTitle:'Save a selected-file list',selectionListNote:'Optional list of planned files, not proof they were saved. Names may contain personal information. The list is downloaded separately and is not added to ZIPs.',selectionListCurrent:'Uses your current Keep choices when you download the list.',selectionListBatch:'Uses this ZIP plan’s starting selection, even if you change Keep later.',selectionListNeedPlan:'Review a smaller-ZIP plan first, or switch to One ZIP.',selectionListName:'List filename',selectionListJson:'Download JSON list',selectionListCsv:'Download CSV list',selectionListFormat:'JSON keeps exact original names. CSV uses “file: ” display names and visible escapes for control characters, for viewing in spreadsheets.',selectionListDone:'List download requested. Check your browser’s downloads. This is a planned list, not a saved-file receipt.',selectionListFailed:'Could not create the list. Your photos and choices are unchanged.',selectionListLimit:'This selection exceeds one ZIP’s limits. Review a smaller-ZIP plan to list its parts.'});
  Object.assign(translations.ja,{selectionListTitle:'保存対象の一覧を保存',selectionListNote:'保存予定の一覧です。保存完了の証明ではありません。名前には個人情報が含まれる場合があります。一覧は別ファイルで保存し、ZIPには追加しません。',selectionListCurrent:'一覧をダウンロードした時点の「残す」の選択を使います。',selectionListBatch:'このZIP保存セットの開始時の選択を使います。あとから「残す」を変えても内容は変わりません。',selectionListNeedPlan:'先に小分けZIPの内容を確認するか、「1つのZIP」に切り替えてください。',selectionListName:'一覧のファイル名',selectionListJson:'JSON一覧をダウンロード',selectionListCsv:'CSV一覧をダウンロード',selectionListFormat:'JSONは元の名前を正確に保持します。表計算向けのCSVは名前に「file: 」を付け、制御文字を見える表記にします。',selectionListDone:'一覧のダウンロードを開始しました。ブラウザーの保存先をご確認ください。保存予定の一覧であり、保存済みの証明ではありません。',selectionListFailed:'一覧を作成できませんでした。写真と選択は変わりません。',selectionListLimit:'1つのZIPの上限を超えています。小分けZIPの内容を確認すると、その保存先を一覧にできます。'});
  Object.assign(translations.en,{"helpAidsTitle":"Comparison aids","helpSaveTitle":"Saving files","helpSelectionList":"Optional JSON/CSV lists are separate files, not save receipts or session backups. Filenames may contain personal information."});
  Object.assign(translations.ja,{"helpAidsTitle":"比較を助ける機能","helpSaveTitle":"保存するとき","helpSelectionList":"JSON/CSV一覧は別ファイルです。保存完了の証明や作業のバックアップではありません。名前の個人情報にもご注意ください。"});
  Object.assign(translations.en,{helpComparePositions:'At 100–400%, link zoom position to compare the same area in both photos. Face views stay independent.',helpPinA:'Pin A to browse the other photos in B. Make B the new A swaps the two; neither photo is marked Keep.',linkComparePosition:'Link zoom position',pinCompareA:'Pin A',promoteCompareB:'Make B the new A',previousB:'Previous B',nextB:'Next B',pinLeftScope:'A was unpinned because it is not in this group.'});
  Object.assign(translations.ja,{helpComparePositions:'100〜400%で「拡大位置を連動」をオンにすると、AとBの同じあたりを見比べられます。顔の拡大は写真ごとに操作できます。',helpPinA:'「Aを固定」をオンにすると、前後のボタンでBだけを切り替えます。「Bを新しいAに」で2枚を入れ替えても、「残す」の選択は変わりません。',linkComparePosition:'拡大位置を連動',pinCompareA:'Aを固定',promoteCompareB:'Bを新しいAに',previousB:'前のB候補',nextB:'次のB候補',pinLeftScope:'このグループに元のAがないため、固定を解除しました。'});
  const storageKeys = { language: 'best-shot-picker.language' };
  let language = readStorage(storageKeys.language) || detectLanguage();
      // Reusable Promise-based confirmation API. Canonical source: components/confirm-dialog.html.
      const AppConfirm = (() => {
        const dialog = $('#appConfirmDialog');
        const title = $('#appConfirmTitle');
        const message = $('#appConfirmMessage');
        const closeButton = $('#appConfirmClose');
        const cancelButton = $('#appConfirmCancel');
        const okButton = $('#appConfirmOk');
        let resolver = null;
        let restoreFocus = null;

        function finish(result) {
          if (!dialog.open) return;
          const currentResolver = resolver;
          resolver = null;
          dialog.close();
          if (restoreFocus instanceof HTMLElement && restoreFocus.isConnected) restoreFocus.focus({ preventScroll: true });
          restoreFocus = null;
          if (currentResolver) currentResolver(result);
        }

        function ask({ title: heading, message: body, confirmLabel, cancelLabel, tone = 'default' } = {}) {
          if (dialog.open) finish(false);
          title.textContent = heading || translate('confirmTitle');
          message.textContent = body || '';
          cancelButton.textContent = cancelLabel || translate('cancel');
          okButton.textContent = confirmLabel || translate('confirmAction');
          okButton.classList.toggle('danger', tone === 'danger');
          okButton.classList.toggle('primary', tone !== 'danger');
          restoreFocus = document.activeElement;
          return new Promise(resolve => {
            resolver = resolve;
            dialog.showModal();
            requestAnimationFrame(() => cancelButton.focus({ preventScroll: true }));
          });
        }

        closeButton.addEventListener('click', () => finish(false));
        cancelButton.addEventListener('click', () => finish(false));
        okButton.addEventListener('click', () => finish(true));
        dialog.addEventListener('cancel', event => { event.preventDefault(); finish(false); });
        dialog.addEventListener('click', event => {
          const rect = dialog.getBoundingClientRect();
          const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
          if (outside) finish(false);
        });

        return Object.freeze({ ask });
      })();
      window.AppConfirm = AppConfirm;

      function readStorage(key) {
        try { return localStorage.getItem(key); } catch { return null; }
      }
      function writeStorage(key, value) {
        try { localStorage.setItem(key, value); } catch { /* Storage may be unavailable in private contexts. */ }
      }
      function detectLanguage() {
        if (APP_CONFIG.defaultLanguage === 'ja' || APP_CONFIG.defaultLanguage === 'en') return APP_CONFIG.defaultLanguage;
        return (navigator.language || '').toLowerCase().startsWith('ja') ? 'ja' : 'en';
      }
      function translate(key) { return translations[language]?.[key] ?? translations.en[key] ?? key; }

      // Reusable toast / Undo API. Canonical source: components/toast.html.
      const AppToast = (() => {
        const root = $('#appToast');
        const message = $('#appToastMessage');
        const action = $('#appToastAction');
        let timer = 0;
        let actionHandler = null;
        let restoreFocus = null;
        function dismiss() {
          const hadFocus = document.activeElement === action;
          clearTimeout(timer);
          timer = 0;
          root.classList.remove('show');
          action.hidden = true;
          actionHandler = null;
          if (hadFocus && restoreFocus) restoreFocus();
          restoreFocus = null;
        }
        function show({ message: text = '', actionLabel = '', onAction = null, onRestoreFocus = null, duration = 3200, tone = 'default' } = {}) {
          clearTimeout(timer);
          message.textContent = String(text);
          root.dataset.tone = tone;
          restoreFocus = onRestoreFocus;
          actionHandler = typeof onAction === 'function' ? onAction : null;
          action.textContent = actionLabel || '';
          action.hidden = !actionHandler || !actionLabel;
          root.classList.add('show');
          if (duration > 0) timer = window.setTimeout(dismiss, duration);
          return Object.freeze({ dismiss });
        }
        action.addEventListener('click', () => {
          const handler = actionHandler;
          dismiss();
          if (handler) handler();
        });
        return Object.freeze({ show, dismiss });
      })();
      window.AppToast = AppToast;
      function showToast(message, options = {}) { $('#appToast').dataset.messageKey=options.messageKey||'selectionChanged';AppToast.show({ message, ...options }); }
  Object.assign(translations.en,{"qualityTitle":"Technical comparison hints","qualityNote":"Hints compare reduced previews within a group. They never choose photos for you.","qualityCandidate":"Comparison candidate","qualityNone":"No recommendation — compare and choose yourself.","qualityPending":"Technical hints are not available yet. Analyze again to try.","qualityIncomparable":"No recommendation: the images are not comparable enough.","qualityUncertain":"No recommendation: the measurements are uncertain.","qualityTie":"No recommendation: there is no clear technical difference.","qualitySingle":"A single photo needs no relative ranking.","qualityFailed":"Technical measurement unavailable; comparison and saving still work.","qualityCount":"groups with a comparison candidate","qualityCountSingle":"group with a comparison candidate","qualityMeasuring":"Measuring preview detail and light","qualityDetail":"Stronger detail signal in the reduced preview","qualityHighlight":"Fewer near-white pixels in the reduced preview","qualityHighlights":"Near-white pixels","qualityDarks":"Near-black pixels","helpQuality":"Groups and technical hints are suggestions; they never choose Keep for you."});
  Object.assign(translations.ja,{"qualityTitle":"技術的な比較のヒント","qualityNote":"同じ組の縮小画像を比べた参考情報です。残す写真は自動で選びません。","qualityCandidate":"比較の候補","qualityNone":"おすすめなし。見比べて選んでください。","qualityPending":"比較のヒントは未計測です。「再解析」で試せます。","qualityIncomparable":"おすすめなし。画像の条件が異なるため比較を控えています。","qualityUncertain":"おすすめなし。計測結果が不確かです。","qualityTie":"おすすめなし。技術的な差がはっきりしません。","qualitySingle":"1枚の写真には相対的な順位を付けません。","qualityFailed":"技術指標を計測できませんでした。比較・保存は利用できます。","qualityCount":"組に比較の候補","qualityCountSingle":"組に比較の候補","qualityMeasuring":"縮小画像の細部と明るさを計測中","qualityDetail":"縮小画像の細部指標が高め","qualityHighlight":"縮小画像の白に近い画素が少なめ","qualityHighlights":"白に近い画素","qualityDarks":"黒に近い画素","helpQuality":"グループや比較のヒントは参考で、自動では「残す」にしません。"});
  Object.assign(translations.en,{"modelLicenses":"Software and model licenses", "similarityTitle": "Similar-photo candidates · Experimental", "similarityFind": "Find similar-photo candidates", "similarityNote": "Candidates can include unrelated photos. Compare them before applying. Your Keep choices stay yours.", "similarityLimit": "Search 2 or more whole automatic, unreviewed groups, up to 36 photos at a time. Processing may be slow on some devices.", "similarityTooMany": "Choose which groups to search, up to 36 photos at a time. Normal comparison and saving remain available.", "similarityTooFew": "Search needs at least two automatic, unreviewed groups. Manual and reviewed groups are left alone.", "similarityLoading": "Preparing local model", "similarityFinding": "Finding candidates", "similarityApply": "Apply this grouping", "similarityDismiss": "Dismiss candidates", "similarityReady": "Review the photos, then apply one grouping if it looks right.", "similarityNone": "No additional candidates found. Existing groups are unchanged.", "similarityCancelled": "Search cancelled. Groups and Keep choices are unchanged.", "similarityFailed": "Search could not finish. Existing groups and Keep choices are safe; you can try again.", "similarityChanged": "Photos or groups changed. Search again for current candidates.", "similarityApplied": "Grouping applied. Keep choices are unchanged. Search again for more candidates.", "helpSimilarity": "Similar-photo search covers 2 or more automatic, unreviewed groups, up to 36 photos. Compare the results before applying a grouping."});
  Object.assign(translations.ja,{"modelLicenses":"ソフトウェアとモデルのライセンス", "similarityTitle": "似た写真の候補・試験的機能", "similarityFind": "似た写真の候補を探す", "similarityNote": "関係のない写真が候補に入ることがあります。適用前に見比べてください。「残す」の選択は変わりません。", "similarityLimit": "自動・未確認のグループを2組以上、合計36枚以内で検索できます。端末によって時間がかかることがあります。", "similarityTooMany": "検索するグループを合計36枚以内で選んでください。通常の比較・保存はそのまま使えます。", "similarityTooFew": "自動・未確認のグループが2組以上必要です。手動・確認済みのグループは対象にしません。", "similarityLoading": "端末内のモデルを準備中", "similarityFinding": "候補を検索中", "similarityApply": "この組み合わせを適用", "similarityDismiss": "候補を閉じる", "similarityReady": "写真を見比べ、よい組み合わせだけを適用してください。", "similarityNone": "追加の候補は見つかりませんでした。グループは変わりません。", "similarityCancelled": "検索を中止しました。グループと「残す」の選択は変わりません。", "similarityFailed": "検索を完了できませんでした。グループと選択は残っています。もう一度お試しください。", "similarityChanged": "写真またはグループが変わりました。もう一度検索してください。", "similarityApplied": "組み合わせを適用しました。「残す」の選択は変わりません。ほかの候補は再検索してください。", "helpSimilarity": "類似検索は自動・未確認の2組以上、計36枚以内が対象です。候補を見比べてから組み合わせを適用してください。"});
  Object.assign(translations.en,{similarityChooseGroups:'Choose search groups',similarityScopeHint:'Select at least 2 whole groups, up to 36 photos total. Manual, reviewed and unanalyzed groups are excluded.',similarityScopeSearch:'Search',similarityScopePhotos:'photos',similarityScopeGroups:'groups',similarityScopeSelected:'Search scope',similarityScopeTooLarge:'Over 36 photos in this group. Compare and save as usual.',similarityScopeNeedGroups:'Select at least 2 groups.',similarityScopeOverLimit:'Select no more than 36 photos.',similarityScopeEmpty:'No eligible groups to search.'});
  Object.assign(translations.ja,{similarityChooseGroups:'検索するグループを選ぶ',similarityScopeHint:'グループを丸ごと2組以上、合計36枚以内で選んでください。手動・確認済み・未解析の組は対象外です。',similarityScopeSearch:'検索する',similarityScopePhotos:'枚',similarityScopeGroups:'組',similarityScopeSelected:'検索範囲',similarityScopeTooLarge:'1組で36枚を超えています。通常の比較・保存は利用できます。',similarityScopeNeedGroups:'2組以上を選んでください。',similarityScopeOverLimit:'合計36枚以内で選んでください。',similarityScopeEmpty:'検索できるグループがありません。'});
  Object.assign(translations.en,{faceFind:'Find faces · Experimental',faceTitle:'Face-position zoom · Experimental',faceNote:'Only photos A and B. Choose a face in each photo independently.',faceLoading:'Preparing face finder',faceFinding:'Finding face positions',faceReady:'Choose a face below to look closer.',faceChoose:'Numbers are local to this photo; they do not match people across photos.',faceNone:'No face found. Whole-image and manual zoom still work.',faceLabel:'Face',faceWhole:'Whole image',faceChoices:'Faces in this photo',faceCancelled:'Face search cancelled. You can try again.',faceFailed:'Face search could not finish. Try again, or use manual zoom.',helpFaces:"Find faces lets you choose a detected position to zoom in. Positions can be missed or wrong; it does not identify people or judge open eyes."});
  Object.assign(translations.ja,{faceFind:'顔を探す・試験的機能',faceTitle:'顔の位置を拡大・試験的機能',faceNote:'AとBの写真だけが対象です。それぞれの写真で顔を選べます。',faceLoading:'顔を探す準備中',faceFinding:'顔の位置を検出中',faceReady:'各写真の下で顔を選ぶと拡大できます。',faceChoose:'番号は写真ごとに付きます。写真間で同じ人物を示すものではありません。',faceNone:'顔が見つかりませんでした。全体表示と手動の拡大は利用できます。',faceLabel:'顔',faceWhole:'全体を表示',faceChoices:'この写真の顔',faceCancelled:'顔の検索を中止しました。もう一度試せます。',faceFailed:'顔の検索を完了できませんでした。再試行するか、手動で拡大してください。',helpFaces:"「顔を探す」で見つけた位置を選ぶと拡大します。誤検出や見落としがあり、人物の識別や目の開閉は判定しません。"});
  Object.assign(translations.en,{imageRegionA:'Photo A: scroll enlarged image with arrow keys',imageRegionB:'Photo B: scroll enlarged image with arrow keys',imageRegionPreview:'Large photo: scroll enlarged image with arrow keys',helpImageKeyboard:"Tab into an enlarged image to pan with arrow keys; Tab out to browse photos again."});
  Object.assign(translations.ja,{imageRegionA:'写真A：矢印キーで拡大画像を移動',imageRegionB:'写真B：矢印キーで拡大画像を移動',imageRegionPreview:'拡大写真：矢印キーで画像を移動',helpImageKeyboard:"Tabで拡大画像に入ると矢印キーで画像内を移動できます。Tabで外へ出ると写真の切替に戻ります。"});
  Object.assign(translations.en,{nextUnreviewed:'Next unreviewed group',reviewAndNext:'Mark reviewed and next',reviewLast:'Mark reviewed',reviewProgress:'groups reviewed',reviewComplete:'All groups reviewed',reviewStart:'Use Next to start reviewing one group at a time.',reviewHint:'You can mark a group reviewed with no photos kept. Next alone leaves its review state unchanged.',reviewChanged:'Group marked reviewed.',helpReview:"Next unreviewed group only moves. Mark reviewed and next records completion. Undo reverses it. New photos stay out of reviewed groups, even if they match."});
  Object.assign(translations.ja,{nextUnreviewed:'次の未確認グループへ',reviewAndNext:'確認済みにして次へ',reviewLast:'確認済みにする',reviewProgress:'グループ確認済み',reviewComplete:'すべてのグループを確認済み',reviewStart:'「次の未確認グループへ」で1組ずつ確認を始められます。',reviewHint:'「残す」が0枚でも確認済みにできます。「次へ」だけでは確認済みにしません。',reviewChanged:'グループを確認済みにしました。',helpReview:"「次の未確認グループへ」は移動だけ。「確認済みにして次へ」は確認を記録し、「元に戻す」で取り消せます。追加した写真は、同じ内容でも確認済みの組には入りません。"});
  Object.assign(translations.en,{groupThumbnailHint:'Each thumbnail represents a group, not a Keep choice.',helpGroupThumbnails:'Group thumbnails help you recognize each scene. They show the current technical candidate when available, otherwise the first available photo in that group. A representative is not automatically kept. Choosing the group filters Photos and Compare without changing Keep choices.'});
  Object.assign(translations.ja,{groupThumbnailHint:'各組の代表画像です。「残す」の選択とは別です。',helpGroupThumbnails:'グループの代表画像で場面を見分けられます。現在の技術候補があればその写真、なければ組の先頭の利用可能な写真を表示します。代表画像を自動で「残す」にはしません。グループを選ぶと写真一覧と比較が絞り込まれますが、「残す」の選択は変わりません。'});
  Object.assign(translations.en,{lead:'Compare photos and save your picks as originals.',otherImport:'Other ways to add photos',helpPicker:'On a phone, use the ⋯ next to Add photos, then Choose from files to pick a locally saved copy.',groupDetails:'Group details',groupView:'Show',analysisDone:'Analysis finished.',similarityTitle:'Find similar photos',similarityNote:'Experimental. Check the photos before applying a group; Keep choices stay unchanged.'});
  Object.assign(translations.ja,{lead:'写真を見比べて、選んだ原本をZIPで保存。',otherImport:'ほかの追加方法',helpPicker:'スマホでGoogle フォトなどから開けないときは、端末に保存して「写真を追加」の横の「⋯」から「ファイルから選択」で開いてください。',groupDetails:'グループの内訳',groupView:'表示',analysisDone:'解析完了',similarityTitle:'似た写真を探す',similarityNote:'試験的な検索です。グループにまとめる前に写真を確認してください。「残す」の選択は変わりません。'});
  // The pin owns a photo ID, never an index into a changing group. Neither view setting changes the photo records.
  const compareView={pinned:null,pinNotice:null,linked:false,center:[.5,.5],offsets:[null,null]};
  const state = { selectionListUrls:new Set(), selectionListDownloading:false, selectionListStatus:'', ordinaryDownloadPending:false, zipBatches:null, zipPlanning:false, zipPlanError:null, modelLicenses:{phase:'idle',text:''}, faceJob:null, faceRevision:0, facePair:[null,null], faceResults:new Map(), faceSelected:[null,null], faceWhole:[false,false], faceMessage:'', similarity:null, similarityScope:null, similarityScopeDraft:null, similarityProposals:[], similarityMessage:'', qualityResults: new Map(), groups: [], groupFilter: '', analysis: null, inputRevision: 0, groupingRevision: 0, analysisMessage: '', photos: [], failures: [], queue: [], generation: 0, nextId: 1, load: null, exporting: null, pair: [null,null], active: 0, previewId: null, previewIds: [], fullUrls: new Map(), downloadUrls: new Set() };
  const outputFilename = $('#outputFilename');
  const defaultZipName = () => `best-shot-picker-${new Date().toLocaleDateString('sv-SE').replaceAll('-','')}`;
  outputFilename.value = defaultZipName();
  $('#selectionListName').value=defaultZipName();
  const mobile = window.AppMobileBottomBar.mount($('#appMobileBottomBar'), { initialPage: 'photos', pageTopOffset: 76, onPageChange:()=>{syncZoomKeyboard();syncComparePosition();} });
  const ready = () => state.photos;
  const kept = () => ready().filter(photo => photo.kept);
  // Session-owned indexes avoid a linear photo search inside every group/card row.
  const photoIndex=new Map(),photoGroups=new Map(),groupPositions=new Map(),cardViews=new Map();
  let keyedRows=new WeakMap(),qualityViews=new WeakMap();
  const byId = id => photoIndex.get(id);
  // Presence checks only: do not inflate assets or start a probe worker.
  function canRunOptionalModels() {
    return typeof window.Worker==='function'&&typeof window.DecompressionStream==='function';
  }
  function syncKeyedChildren(parent,entries,keyOf,create,update){
    let rows=keyedRows.get(parent);if(!rows){parent.replaceChildren();rows=new Map();keyedRows.set(parent,rows);}
    const keys=new Set(entries.map(keyOf));
    for(const [key,node] of rows){if(!keys.has(key)){node.remove();rows.delete(key);}}
    entries.forEach((entry,index)=>{
      const key=keyOf(entry);let node=rows.get(key);
      // A reset may remove nodes outside this helper. Never reuse their handlers.
      if(!node||node.parentNode!==parent){node=create(entry,key);rows.set(key,node);}
      update(node,entry,key);
      if(parent.children[index]!==node)parent.insertBefore(node,parent.children[index]||null);
    });
  }
  function setTextIfChanged(node,text){if(node.textContent!==text)node.textContent=text;}
  function setAttributeIfChanged(node,name,value){value=String(value);if(node.getAttribute(name)!==value)node.setAttribute(name,value);}

  const sizeText = bytes => new Intl.NumberFormat(language,{maximumFractionDigits:1}).format(bytes >= 1048576 ? bytes/1048576 : bytes/1024)+(bytes >= 1048576 ? ' MB':' KB');
  const summary = () => `${ready().length} ${translate('loaded')} · ${kept().length} ${translate('selected')}`;
  function el(tag, className, text) { const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node; }
  $('#footerVersion').textContent='v'+APP_CONFIG.version;
  $('#buildVersion').textContent=APP_CONFIG.version;
  const built=new Date(window.StandaloneAssets.manifest.generatedAtUtc);
  $('#builtAt').textContent=Number.isFinite(built.getTime())?built.toISOString().slice(0,16).replace('T',' ')+' UTC':'—';
  function applyLanguage() {
    document.documentElement.lang=language;
    document.title=language==='ja'?'ベストショット選び — Best Shot Picker':'Best Shot Picker';
    document.querySelectorAll('[data-i18n]').forEach(node=>node.textContent=translate(node.dataset.i18n));
    document.querySelectorAll('[data-i18n-title]').forEach(node=>node.title=translate(node.dataset.i18nTitle));
    document.querySelectorAll('[data-i18n-aria-label]').forEach(node=>node.setAttribute('aria-label',translate(node.dataset.i18nAriaLabel)));
    $('#languageButton').textContent=language==='ja'?'EN':'JA';
    $('#languageButton').setAttribute('aria-label',language==='ja'?'英語に切り替え':'Switch to Japanese');
        $('#languageButton').title = $('#languageButton').getAttribute('aria-label');
    const exportMessage = $('#exportResult').dataset.messageKey;
    if(state.exportFailure)$('#exportResult').textContent=zipFailureMessage(state.exportFailure);else if(exportMessage)$('#exportResult').textContent=translate(exportMessage);
    if($('#appToast').classList.contains('show')&&!$('#appToastAction').hidden){$('#appToastMessage').textContent=translate($('#appToast').dataset.messageKey||'selectionChanged');$('#appToastAction').textContent=translate('undo');}
    render();renderModelLicenses();if($('#similarityScopeDialog').open)renderSimilarityScope();
  }
  function revealToast(){const action=$('#appToastAction');(action.hidden?$('#appToast'):action).scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});}
  function selectPhoto(photo, source = 'compare') {
    if(!photo)return;
    const toast = $('#appToast');
    $('#toastHost').append(toast); // Keep the reusable node outside replaceable lists.
    const previous=photo.kept;photo.kept=!previous;render();
    const host = $('#previewDialog').open ? $('#previewToastHost') : source === 'grid' ? $(`#photo-${photo.id} .photo-info`) : source === 'save' ? $('#saveToastHost') : document.querySelector(`[data-slot="${state.active}"]`);
    host.append(toast);
    const focusSelection = () => { const control = $('#previewDialog').open ? $('#previewKeep') : toast.parentElement.querySelector('.keep-button') || ($('#selectedList button')) || $('#clearButton'); control?.focus({preventScroll:true}); };
    const generation=state.generation;
    showToast(translate('selectionChanged'),{actionLabel:translate('undo'),duration:7000,onRestoreFocus:focusSelection,onAction:()=>{if(generation!==state.generation||!byId(photo.id))return;photo.kept=previous;render();focusSelection();}});
    revealToast();
  }
  function renderGrid() {
    const grid=$('#photoGrid'),filter=state.groups.find(g=>g.id===state.groupFilter),visible=filter?new Set(filter.ids):null;
    for(const photo of ready()){
      let view=cardViews.get(photo.id);
      if(!view){
        const card=el('article','photo-card');card.id=`photo-${photo.id}`;
        const open=el('button','photo-open');open.type='button';open.dataset.id=photo.id;
        const image=el('img');image.src=photo.thumbnailUrl;image.alt='';image.loading='lazy';open.append(image);open.addEventListener('click',event=>openPreview(photo.id,event.currentTarget,comparisonPhotos()));
        const info=el('div','photo-info'),name=el('span','photo-name',photo.name),details=el('p','photo-details'),keep=el('button','button keep-button'),quality=el('p','photo-quality'),analysis=el('p','photo-analysis');
        name.title=photo.name;keep.type='button';keep.addEventListener('click',()=>selectPhoto(photo,'grid'));info.append(name,details,keep,quality,analysis);card.append(open,info);grid.append(card);
        view={card,open,details,keep,quality,analysis,language:null,kept:null,status:null};cardViews.set(photo.id,view);
      }
      const languageChanged=view.language!==language,hidden=!!visible&&!visible.has(photo.id);
      if(view.card.hidden!==hidden)view.card.hidden=hidden;
      if(languageChanged||view.status!==photo.duplicateStatus){setTextIfChanged(view.analysis,photoAnalysisLabel(photo));view.status=photo.duplicateStatus;}
      renderPhotoQuality(view.quality,photo);
      if(languageChanged){setAttributeIfChanged(view.open,'aria-label',`${translate('view')}: ${photo.name}`);setTextIfChanged(view.details,`${photo.width} × ${photo.height} · ${sizeText(photo.size)}`);}
      if(languageChanged||view.kept!==photo.kept){view.card.classList.toggle('kept',photo.kept);setTextIfChanged(view.keep,translate(photo.kept?'kept':'keep'));setAttributeIfChanged(view.keep,'aria-pressed',photo.kept);setAttributeIfChanged(view.keep,'aria-label',`${translate(photo.kept?'unkeep':'keep')}: ${photo.name}`);view.kept=photo.kept;}
      view.language=language;
    }
  }
  function getFullUrl(photo) { if(!state.fullUrls.has(photo.id))state.fullUrls.set(photo.id,URL.createObjectURL(photo.file));return state.fullUrls.get(photo.id); }
  function releaseUnusedFullUrls() { const live=new Set([...state.pair,state.previewId]);for(const[id,url]of state.fullUrls){if(!live.has(id)){URL.revokeObjectURL(url);state.fullUrls.delete(id);}} }
  // Native scrolling belongs to the focused image, even at its scroll boundary.
  function syncZoomKeyboard() {
    document.querySelectorAll('.image-viewport').forEach(viewport=>{
      const image=viewport.querySelector('img');
      const scrollable=!!image?.getAttribute('src')&&viewport.clientWidth>0&&viewport.clientHeight>0&&(viewport.scrollWidth>viewport.clientWidth+1||viewport.scrollHeight>viewport.clientHeight+1);
      const index=scrollable?0:-1;if(viewport.tabIndex!==index)viewport.tabIndex=index;
    });
  }
  function zoomImage(img, viewport, photo, value) { viewport.classList.toggle('zoomed',value!=='fit');img.style.width=value==='fit'?'':`${photo.width*Number(value)}px`;img.style.height=value==='fit'?'':`${photo.height*Number(value)}px`;syncZoomKeyboard(); }
  // Ordinary zoom draws browser-oriented image pixels directly from the viewport's origin.
  // Map the visible center, not a percentage of the scroll bar (different crops and aspect ratios).
  function readCompareAxis(offset,viewport,image) {
    return image<=viewport ? 0.5 : Math.max(0,Math.min(1,(offset+viewport/2)/image));
  }
  function writeCompareAxis(center,viewport,image) {
    return Math.max(0,Math.min(image-viewport,center*image-viewport/2));
  }
  function canLinkCompare(){
    return compareView.linked && $('#compareZoom').value!=='fit' && state.pair[0] && state.pair[1] &&
      state.pair[0]!==state.pair[1] && !state.faceSelected.some(n=>n!==null) && !state.faceWhole.some(Boolean);
  }
  function applyCompareCenter(index){
    const slot=index?'B':'A',v=$('#viewport'+slot),img=$('#image'+slot);
    if(!v.clientWidth||!v.clientHeight||!img.clientWidth||!img.clientHeight)return;
    const left=writeCompareAxis(compareView.center[0],v.clientWidth,img.clientWidth);
    const top=writeCompareAxis(compareView.center[1],v.clientHeight,img.clientHeight);
    if(Math.abs(v.scrollLeft-left)>.5||Math.abs(v.scrollTop-top)>.5)v.scrollTo(left,top);
    // Native scroll events arrive later. Remember the actual (rounded/clamped) position,
    // so a receiving pane cannot echo its edge clamp back into the shared center.
    compareView.offsets[index]=[v.scrollLeft,v.scrollTop];
  }
  function trackCompareScroll(index,initialize=false){
    if(!canLinkCompare())return;
    const slot=index?'B':'A',v=$('#viewport'+slot),img=$('#image'+slot),last=compareView.offsets[index];
    if(!v.clientWidth||!v.clientHeight||!img.clientWidth||!img.clientHeight)return;
    const pos=[v.scrollLeft,v.scrollTop];
    if(!initialize&&last&&pos[0]===last[0]&&pos[1]===last[1])return;
    if(initialize||(!last||pos[0]!==last[0])&&img.clientWidth>v.clientWidth)
      compareView.center[0]=readCompareAxis(pos[0],v.clientWidth,img.clientWidth);
    if(initialize||(!last||pos[1]!==last[1])&&img.clientHeight>v.clientHeight)
      compareView.center[1]=readCompareAxis(pos[1],v.clientHeight,img.clientHeight);
    compareView.offsets[index]=pos;applyCompareCenter(1-index);
  }
  function syncComparePosition(){
    if($('#compareZoom').value==='fit')compareView.center=[.5,.5];
    if(!canLinkCompare())return;
    applyCompareCenter(0);applyCompareCenter(1);
  }
  function nextCompareId(ids,current,delta,pinned) {
    const choices=pinned?ids.filter(id=>id!==pinned):ids;
    const at=choices.indexOf(current);
    return at<0||choices.length<2?null:choices[(at+delta+choices.length)%choices.length];
  }
  function renderCompare() {
    renderReviewNavigation();
    const candidates=comparisonPhotos();$('#compareGroupLabel').textContent=state.groupFilter?groupLabel(state.groups.find(g=>g.id===state.groupFilter)):translate('allPhotos');
    $('#compareEmpty').hidden=candidates.length>0;$('#compareWorkspace').hidden=!candidates.length;
    const ids=candidates.map(p=>p.id),hadA=ids.includes(state.pair[0]);
    if(compareView.pinNotice!==state.groupFilter)compareView.pinNotice=null;
    if(compareView.pinned&&(!ids.includes(compareView.pinned)||state.pair[0]!==compareView.pinned)){
      compareView.pinNotice=ids.includes(compareView.pinned)?null:state.groupFilter;compareView.pinned=null;
    }
    if(!candidates.length){
      state.pair=[null,null];compareView.pinNotice=null;compareView.linked=false;compareView.center=[.5,.5];compareView.offsets=[null,null];
      $('#compareZoom').value='fit';syncFacePair();renderFaces();releaseUnusedFullUrls();return;
    }
    if(!hadA)state.pair[0]=ids[0];
    if(!ids.includes(state.pair[1])||((!hadA||compareView.pinned)&&state.pair[1]===state.pair[0]))
      state.pair[1]=ids.find(id=>id!==state.pair[0])||null;
    const distinct=!!state.pair[1]&&state.pair[0]!==state.pair[1];
    const pin=$('#pinCompareA'),link=$('#linkComparePosition'),promote=$('#promoteCompareB');
    pin.checked=!!compareView.pinned;pin.disabled=!compareView.pinned&&!distinct;
    link.checked=compareView.linked;link.disabled=!distinct;
    promote.hidden=!compareView.pinned;promote.disabled=!distinct;
    $('#comparePinNotice').hidden=compareView.pinNotice===null;
    setTextIfChanged($('#comparePinNotice'),compareView.pinNotice!==null?translate('pinLeftScope'):'');
    if(!state.pair[state.active])state.active=0;
    syncFacePair();
    ['A','B'].forEach((slot,index)=>{
      const photo=byId(state.pair[index]);const select=$(`#select${slot}`);
      const options=index===1&&compareView.pinned?candidates.filter(item=>item.id!==compareView.pinned):candidates;
      setOptions(select,options.map(item=>[item.id,item.name]),photo?.id||'');
      select.value=photo?.id||'';select.disabled=!photo||(index===0&&!!compareView.pinned);
      const img=$(`#image${slot}`);if(photo){const url=getFullUrl(photo);if(img.src!==url){img.src=url;$('#viewport'+slot).scrollTo(0,0);}img.alt=photo.name;renderComparisonImage(img,$('#viewport'+slot),photo,index);}else{img.removeAttribute('src');img.alt='';}
      $(`#dimensions${slot}`).textContent=photo?`${photo.width} × ${photo.height}`:'';renderPhotoQuality($(`#quality${slot}`),photo,true);
      const button=$(`#keep${slot}`);button.disabled=!photo;button.textContent=translate(photo?.kept?'kept':'keep');button.setAttribute('aria-pressed',String(!!photo?.kept));
      $(`#slot${slot}`).disabled=!photo;$(`#slot${slot}`).classList.toggle('active',state.active===index);$(`#slot${slot}`).setAttribute('aria-pressed',String(state.active===index));document.querySelector(`[data-slot="${index}"]`).classList.toggle('is-active',state.active===index);
    });
    const canBrowse=!!nextCompareId(ids,state.pair[compareView.pinned?1:state.active],1,compareView.pinned);
    $('#previousButton').disabled=!canBrowse;$('#nextButton').disabled=!canBrowse;
    setTextIfChanged($('#previousButton'),translate(compareView.pinned?'previousB':'previous'));
    setTextIfChanged($('#nextButton'),translate(compareView.pinned?'nextB':'next'));
    syncComparePosition();
    renderFaces();releaseUnusedFullUrls();
  }
  // Face positions are temporary, pair-scoped display hints. They never enter photo,
  // grouping, quality, Keep or export records.
  function invalidateFaces(message='') {
    const job=state.faceJob;state.faceJob=null;
    if(job){clearTimeout(job.timer);job.controller.abort();job.client?.cancel();}
    state.faceResults.clear();state.faceSelected=[null,null];state.faceWhole=[false,false];
    state.faceMessage=message;
    ['A','B'].forEach(slot=>{delete $(`#viewport${slot}`).dataset.faceLayout;});
  }
  function syncFacePair() {
    if(state.facePair.some((id,index)=>id!==state.pair[index])){
      state.faceRevision++;invalidateFaces();state.facePair=[...state.pair];
    }
  }
  function assertFaceCurrent(job) {
    assertCurrent(job.generation,job.controller.signal);
    if(state.faceJob!==job||job.revision!==state.faceRevision||job.input!==state.inputRevision||job.pair.some((id,index)=>id!==state.pair[index])||job.photos.some(photo=>byId(photo.id)!==photo||photo.file!==job.files.get(photo.id)))throw new DOMException('Cancelled','AbortError');
  }
  function renderFaces() {
    const job=state.faceJob;
    $('#findFacesButton').disabled=!canRunOptionalModels()||!!state.load||!!state.analysis||!!job||!state.pair.some(id=>byId(id));
    $('#cancelFacesButton').hidden=!job;
    $('#faceStatus').textContent=job?`${translate(job.phase)} ${job.done} / ${job.photos.length}`:!canRunOptionalModels()?translate('optionalUnavailable'):state.faceMessage?translate(state.faceMessage):'';
    ['A','B'].forEach((slot,index)=>{
      const photo=byId(state.pair[index]),result=photo&&state.faceResults.get(photo.id);
      const controls=$(`#faceControls${slot}`),choices=$(`#faceChoices${slot}`);
      controls.hidden=!result;
      if(!result){choices.replaceChildren();delete choices.dataset.photoId;return;}
      // Retain focused buttons on Keep/language updates; numbering belongs to one photo.
      if(choices.dataset.photoId!==photo.id||choices.children.length!==result.faces.length){
        choices.dataset.photoId=photo.id;
        choices.replaceChildren(...result.faces.map((face,faceIndex)=>{
          const button=el('button','button quiet');button.type='button';button.dataset.faceIndex=String(faceIndex);
          button.addEventListener('click',()=>{
            if(state.pair[index]!==photo.id||state.faceResults.get(photo.id)!==result)return;
            state.faceSelected[index]=faceIndex;state.faceWhole[index]=false;state.active=index;
            delete $(`#viewport${slot}`).dataset.faceLayout;renderCompare();
          });return button;
        }));
      }
      [...choices.children].forEach((button,faceIndex)=>{
        button.textContent=`${translate('faceLabel')} ${faceIndex+1}`;
        button.setAttribute('aria-label',`${slot}: ${translate('faceLabel')} ${faceIndex+1}`);
        button.setAttribute('aria-pressed',String(state.faceSelected[index]===faceIndex));
      });
      const whole=$(`#wholeImage${slot}`);whole.setAttribute('aria-pressed',String(state.faceWhole[index]));
      whole.setAttribute('aria-label',`${slot}: ${translate('faceWhole')}`);
      $(`#faceMessage${slot}`).textContent=translate(result.faces.length?'faceChoose':'faceNone');
    });
  }
  function renderComparisonImage(img,viewport,photo,index) {
    const result=state.faceResults.get(photo.id),face=result?.faces[state.faceSelected[index]];
    if(face){scheduleFaceView(index);return;}
    delete viewport.dataset.faceLayout;viewport.classList.remove('face-zoom');img.style.margin='';
    zoomImage(img,viewport,photo,state.faceWhole[index]?'fit':$('#compareZoom').value);
  }
  function scheduleFaceView(index) {
    const slot=['A','B'][index],id=state.pair[index],photo=byId(id),result=state.faceResults.get(id);
    const selected=state.faceSelected[index],face=result?.faces[selected];if(!photo||!face)return;
    const generation=state.generation,revision=state.faceRevision,img=$(`#image${slot}`),viewport=$(`#viewport${slot}`),url=state.fullUrls.get(id);
    requestAnimationFrame(()=>{
      if(generation!==state.generation||revision!==state.faceRevision||state.pair[index]!==id||byId(id)!==photo||state.faceResults.get(id)!==result||state.faceSelected[index]!==selected||img.src!==url||!viewport.isConnected)return;
      const width=viewport.clientWidth,height=viewport.clientHeight;if(!width||!height)return;
      const key=`${revision}:${id}:${selected}:${width}:${height}`;if(viewport.dataset.faceLayout===key)return;
      const view=FaceGeometry.faceView(face,result.width,result.height,width,height);
      viewport.classList.add('zoomed','face-zoom');img.style.width=`${view.width}px`;img.style.height=`${view.height}px`;img.style.margin=`${view.insetY}px ${view.insetX}px`;
      viewport.scrollTo(view.left,view.top);viewport.dataset.faceLayout=key;syncZoomKeyboard();
    });
  }
  async function facePixels(photo,job) {
    assertFaceCurrent(job);const image=new Image();let canvas;
    try{
      await new Promise((resolve,reject)=>{
        let settled=false;const timer=setTimeout(()=>finish(new Error('Face image decode timeout')),15000);
        const onAbort=()=>finish(new DOMException('Cancelled','AbortError'));
        function finish(error){if(settled)return;settled=true;clearTimeout(timer);job.controller.signal.removeEventListener('abort',onAbort);image.onload=image.onerror=null;error?reject(error):resolve();}
        job.controller.signal.addEventListener('abort',onAbort,{once:true});image.onload=()=>finish();image.onerror=()=>finish(new Error('Face image unavailable'));image.src=getFullUrl(photo);
      });
      assertFaceCurrent(job);
      // naturalWidth/Height and canvas drawImage share browser-applied EXIF orientation.
      // Never infer coordinates from encoded dimensions or rotate an already oriented image.
      const originalWidth=image.naturalWidth,originalHeight=image.naturalHeight;
      if(originalWidth!==photo.width||originalHeight!==photo.height||!originalWidth||!originalHeight)throw new Error('Oriented image dimensions changed');
      const scale=Math.min(1,FaceGeometry.CONFIG.sampleLongEdge/Math.max(originalWidth,originalHeight));
      const width=Math.max(1,Math.round(originalWidth*scale)),height=Math.max(1,Math.round(originalHeight*scale));
      canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const context=canvas.getContext('2d',{willReadFrequently:true});if(!context)throw new Error('No face canvas');
      context.fillStyle='#fff';context.fillRect(0,0,width,height);context.drawImage(image,0,0,width,height);
      const rgba=context.getImageData(0,0,width,height).data,rgb=new Uint8Array(width*height*3);
      for(let p=0,q=0;p<rgba.length;p+=4){rgb[q++]=rgba[p];rgb[q++]=rgba[p+1];rgb[q++]=rgba[p+2];}
      assertFaceCurrent(job);return{rgb,width,height,originalWidth,originalHeight};
    }finally{image.removeAttribute('src');if(canvas)canvas.width=canvas.height=0;}
  }
  async function findFaces() {
    if(state.load||state.analysis||state.faceJob||$('#groupDialog').open||$('#similarityScopeDialog').open)return;
    if(!canRunOptionalModels()){renderFaces();return;}
    syncFacePair();const photos=[...new Set(state.pair)].map(byId).filter(Boolean);if(!photos.length)return;
    if(state.similarity)invalidateSimilarity('similarityCancelled',{preserveScope:true});
    invalidateFaces();
    const job={controller:new AbortController(),generation:state.generation,input:state.inputRevision,revision:state.faceRevision,pair:[...state.pair],photos,files:new Map(photos.map(photo=>[photo.id,photo.file])),client:null,phase:'faceLoading',done:0};
    state.faceJob=job;
    job.timer=setTimeout(()=>{if(state.faceJob===job){invalidateFaces('faceFailed');renderCompare();renderSimilarity();}},60000);
    renderCompare();renderSimilarity();
    try{
      const assets=window.StandaloneAssets;
      const [runtimeSource,detectorSource,workerSource,modelText,weights]=await Promise.all([
        assets.textAsync('tfjs','runtime'),assets.textAsync('face-detection','detector'),assets.textAsync('face-detection','worker'),assets.textAsync('face-detection','model'),assets.bytesAsync('face-detection','weights')]);
      assertFaceCurrent(job);
      job.client=new window.FaceWorkerClient({runtimeSource:runtimeSource+'\n'+detectorSource,workerSource,modelJson:JSON.parse(modelText),weightData:weights.slice().buffer});
      const abort=()=>job.client?.cancel();job.controller.signal.addEventListener('abort',abort,{once:true});
      try{
        await job.client.ready;assertFaceCurrent(job);job.phase='faceFinding';renderFaces();
        const results=new Map();
        for(const photo of photos){
          const pixels=await facePixels(photo,job);assertFaceCurrent(job);
          const result=await job.client.infer({rgb:pixels.rgb,width:pixels.width,height:pixels.height},{signal:job.controller.signal});assertFaceCurrent(job);
          const faces=FaceGeometry.normalizeFaces(result.faces,pixels.width,pixels.height);
          results.set(photo.id,{faces,width:pixels.originalWidth,height:pixels.originalHeight});job.done++;renderFaces();
          await new Promise(resolve=>setTimeout(resolve,0));assertFaceCurrent(job);
        }
        await job.client.close();assertFaceCurrent(job);
        state.faceResults=results;state.faceMessage=[...results.values()].some(result=>result.faces.length)?'faceReady':'faceNone';
      }finally{job.controller.signal.removeEventListener('abort',abort);}
    }catch(error){
      if(state.faceJob===job){state.faceResults.clear();state.faceMessage=error.name==='AbortError'?'faceCancelled':'faceFailed';}
    }finally{
      clearTimeout(job.timer);job.client?.dispose();
      if(state.faceJob===job){state.faceJob=null;renderCompare();renderSimilarity();}
    }
  }
  $('#findFacesButton').addEventListener('click',()=>void findFaces());
  $('#cancelFacesButton').addEventListener('click',()=>{invalidateFaces('faceCancelled');renderCompare();$('#findFacesButton').focus({preventScroll:true});});
  ['A','B'].forEach((slot,index)=>{
    $(`#wholeImage${slot}`).addEventListener('click',()=>{
      state.faceSelected[index]=null;state.faceWhole[index]=true;delete $(`#viewport${slot}`).dataset.faceLayout;
      renderCompare();$(`#viewport${slot}`).scrollTo(0,0);
    });
    $(`#image${slot}`).addEventListener('load',()=>scheduleFaceView(index));
  });
  if(typeof ResizeObserver==='function'){
    const observer=new ResizeObserver(()=>{scheduleFaceView(0);scheduleFaceView(1);syncComparePosition();syncZoomKeyboard();});
    document.querySelectorAll('.image-viewport, .image-viewport img').forEach(node=>observer.observe(node));
  }
  window.addEventListener('resize',()=>{scheduleFaceView(0);scheduleFaceView(1);syncComparePosition();syncZoomKeyboard();});
  document.querySelectorAll('.image-viewport img').forEach(img=>img.addEventListener('load',syncZoomKeyboard));
  window.addEventListener('pagehide',()=>invalidateFaces());
  window.addEventListener('pageshow',event=>{if(event.persisted)renderCompare();});
  function renderSave() {
    const selected=kept();const duplicates=selected.map(p=>p.duplicateSetId).filter(Boolean);$('#duplicateWarning').hidden=new Set(duplicates).size===duplicates.length;$('#saveSummary').textContent=`${selected.length} ${translate('selected')} · ${sizeText(selected.reduce((sum,p)=>sum+p.size,0))}`;
    syncKeyedChildren($('#selectedList'),selected,photo=>photo.id,photo=>{const row=el('li'),image=el('img'),open=el('button'),remove=el('button','button remove-selection');image.src=photo.thumbnailUrl;image.alt='';image.loading='lazy';open.type='button';open.append(el('span','',photo.name));open.title=photo.name;open.addEventListener('click',event=>openPreview(photo.id,event.currentTarget,kept()));remove.type='button';remove.addEventListener('click',()=>selectPhoto(photo,'save'));row.append(image,open,remove);return row;},(row,photo)=>{const remove=row.querySelector('.remove-selection');setTextIfChanged(remove,translate('unkeep'));setAttributeIfChanged(remove,'aria-label',`${translate('unkeep')}: ${photo.name}`);});
    $('#saveEmpty').hidden=!!selected.length;$('#downloadButton').disabled=!selected.length||!!state.exporting||!!state.zipBatches||state.zipPlanning;$('#mobileSaveLabel').textContent=`${translate('save')}${selected.length?` (${selected.length})`:''}`;renderZipBatches();renderSelectionList();
  }
  function groupLabel(group,compact=false){
    if(!group)return translate('allPhotos');
    const index=groupPositions.get(group.id)||state.groups.indexOf(group)+1,count=group.ids.length,selected=group.ids.filter(id=>byId(id)?.kept).length;
    const parts=[translate(count===1?'single':'group')+' '+index];
    if(!compact||count>1)parts.push(count+' '+translate('loaded'));
    if(!compact||selected)parts.push(selected+' '+translate('selected'));
    if(!compact||group.manual)parts.push(translate(group.manual?'manual':'automatic'));
    if(group.reviewed)parts.push(translate('reviewed'));
    return parts.join(' · ');
  }
  function comparisonPhotos(){const group=state.groups.find(g=>g.id===state.groupFilter);return group?group.ids.map(byId).filter(Boolean):ready();}
  function photoAnalysisLabel(photo){const status={pending:'pending','unique-size':'uniqueSize',checked:'checked',duplicate:'identical','skipped-large':'skippedLarge',unavailable:'unavailable',failed:'analysisFailedFile'}[photo.duplicateStatus]||'pending';const time=photo.captureTime;const text=time?`${translate(time.source==='exif-original'?'captureOriginal':'captureDigitized')}: ${time.display}${time.domain==='wall'?' ('+translate('unknownZone')+')':''}`:`${translate('modified')}: ${new Date(photo.timestamp).toLocaleString(language)}`;return `${translate(status)} · ${text}`;}
  function setOptions(select,entries,value){
    syncKeyedChildren(select,entries,entry=>entry[0],([id])=>{const option=el('option');option.value=id;return option;},(option,[id,text])=>setTextIfChanged(option,text));
    select.value=entries.some(([id])=>id===value)?value:(entries[0]?.[0]||'');
  }
  // Candidates are derived from current group membership, never stored in Undo patches or Keep state.
  function qualityResult(group){
    if(!group||group.ids.length<2)return{candidateId:null,status:'single',reasons:[]};
    const photos=group.ids.map(byId);
    if(photos.some(p=>!p?.qualityMetrics))return{candidateId:null,status:photos.some(p=>p?.qualityStatus==='failed')?'failed':'pending',reasons:[]};
    try{return Quality.recommend(photos.map(p=>({id:p.id,metrics:p.qualityMetrics})));}
    catch{return{candidateId:null,status:'uncertain',reasons:[]};}
  }
  function qualityReason(reason){return translate({'clearer-detail':'qualityDetail','less-highlight-clipping':'qualityHighlight'}[reason]||'qualityUncertain');}
  function qualityMessage(result){
    if(result.candidateId)return `${translate('qualityCandidate')}: ${byId(result.candidateId)?.name||''} · ${result.reasons.map(qualityReason).join(' · ')}`;
    return translate({single:'qualitySingle',pending:'qualityPending',failed:'qualityFailed',incomparable:'qualityIncomparable',uncertain:'qualityUncertain','near-tie':'qualityTie'}[result.status]||'qualityNone');
  }
  // A representative is only a visual wayfinder; it never implies Keep.
  function groupRepresentative(group) {
    const candidate=state.qualityResults.get(group.id)?.candidateId;
    if(group.ids.includes(candidate)){const photo=byId(candidate);if(photo?.thumbnailUrl)return photo;}
    return group.ids.map(byId).find(photo=>photo?.thumbnailUrl)||null;
  }
  function updateGroupChip(button,group) {
    const image=button.querySelector('img'),photo=groupRepresentative(group);
    image.hidden=!photo;
    if(photo)setAttributeIfChanged(image,'src',photo.thumbnailUrl);else image.removeAttribute('src');
    setTextIfChanged(button.querySelector('.group-chip-label'),groupLabel(group,true));
    setAttributeIfChanged(button,'aria-label',groupLabel(group));
    const active=state.groupFilter===group.id;
    if(button.classList.contains('active')!==active)button.classList.toggle('active',active);
    setAttributeIfChanged(button,'aria-pressed',active);
  }
  function renderPhotoQuality(node,photo,details=false){
    const group=photo?photoGroups.get(photo.id):null,result=state.qualityResults.get(group?.id);
    const signature=JSON.stringify([language,photo?.id,photo?.qualityStatus,details,details?photo?.qualityMetrics:null,result?.candidateId,result?.reasons]);
    if(qualityViews.get(node)===signature)return;qualityViews.set(node,signature);
    node.replaceChildren();node.classList.remove('is-candidate');node.hidden=!photo;if(!photo)return;
    if(result?.candidateId===photo.id){node.append(el('strong','quality-badge',translate('qualityCandidate')),el('span','',result.reasons.map(qualityReason).join(' · ')));node.classList.add('is-candidate');}
    else if(photo.qualityStatus==='failed')node.append(el('span','',translate('qualityFailed')));
    if(details&&photo.qualityMetrics){const m=photo.qualityMetrics;node.append(el('span','quality-measures',`${translate('qualityHighlights')}: ${(m.highlightRatio*100).toFixed(1)}% · ${translate('qualityDarks')}: ${(m.darkRatio*100).toFixed(1)}%`));}
    node.hidden=!node.childNodes.length;
  }
  function renderGroups(){
    photoGroups.clear();groupPositions.clear();state.groups.forEach((group,index)=>{groupPositions.set(group.id,index+1);group.ids.forEach(id=>photoGroups.set(id,group));});
    state.qualityResults=new Map(state.groups.map(g=>[g.id,qualityResult(g)]));$('#groupTools').hidden=!ready().length;if(!state.groups.some(g=>g.id===state.groupFilter))state.groupFilter='';
    setOptions($('#groupFilter'),[['',translate('allPhotos')],...state.groups.map(g=>[g.id,groupLabel(g,true)])],state.groupFilter);
    syncKeyedChildren($('#groupList'),state.groups,group=>group.id,group=>{const button=el('button','button group-chip'),image=el('img','group-thumbnail');button.type='button';button.dataset.groupId=group.id;image.alt='';image.loading='lazy';image.decoding='async';image.width=48;image.height=40;button.append(image,el('span','group-chip-label'));button.addEventListener('click',()=>{state.groupFilter=state.groupFilter===group.id?'':group.id;render();$('#groupFilter').focus({preventScroll:true});});return button;},updateGroupChip);
    const active=state.groups.find(g=>g.id===state.groupFilter),candidateCount=[...state.qualityResults.values()].filter(r=>r.candidateId).length;$('#qualitySummary').textContent=active?qualityMessage(state.qualityResults.get(active.id)):candidateCount?`${candidateCount} ${translate(candidateCount===1?'qualityCountSingle':'qualityCount')}. ${translate('qualityNote')}`:translate('qualityNone');
    const duplicateSets=new Set(ready().map(p=>p.duplicateSetId).filter(Boolean)),multi=state.groups.filter(g=>g.ids.length>1).length,singles=state.groups.length-multi;
    const counts=language==='ja'?[multi&&multi+'組',singles&&'単独'+singles+'枚',duplicateSets.size&&'同一内容'+duplicateSets.size+'組']:[multi&&multi+(multi===1?' group':' groups'),singles&&singles+(singles===1?' single':' singles'),duplicateSets.size&&duplicateSets.size+(duplicateSets.size===1?' duplicate set':' duplicate sets')];
    setTextIfChanged($('#groupSummary'),counts.filter(Boolean).join(' · '));
    $('#analysisResult').classList.toggle('sr-only',state.analysisMessage==='analysisDone');
    $('#organizeButton').disabled=!state.groups.length||!!state.load;$('#analyzeButton').disabled=!!state.analysis||!!state.load;$('#regroupButton').disabled=!!state.analysis||!!state.load;$('#analysisResult').textContent=state.analysisMessage?translate(state.analysisMessage):'';
  }
  function stopAnalysis(){const job=state.analysis;if(job){job.controller.abort();state.analysis=null;}$('#analysisProgress').hidden=true;}
  async function analyzePhotos(reset=false){
    if(state.load||$('#groupDialog').open||!ready().length)return;invalidateFaces();invalidateSimilarity();stopAnalysis();const job={controller:new AbortController(),generation:state.generation,input:state.inputRevision,groups:state.groupingRevision};state.analysis=job;state.analysisMessage='';$('#analysisProgress').hidden=false;
    const current=()=>state.analysis===job&&job.generation===state.generation&&job.input===state.inputRevision&&job.groups===state.groupingRevision&&!job.controller.signal.aborted;
    const progress=(key,done,total)=>{if(!current())return;$('#analysisStatus').textContent=`${translate(key)} ${done} / ${total}`;$('#analysisMeter').max=Math.max(1,total);$('#analysisMeter').value=done;};
    renderWorkMemo();renderGroups();renderSimilarity();renderCompare();try{
      const originals=ready().map(p=>({id:p.id,file:p.file,size:p.size}));
      const exact=await Core.findExactDuplicates(originals,{signal:job.controller.signal,onProgress:p=>progress(p.phase==='comparing'?'comparing':'hashing',p.completedFiles,p.totalFiles)});if(!current())return;
      const duplicateIds=new Map();exact.sets.forEach(ids=>ids.forEach(id=>duplicateIds.set(id,`duplicate-${ids[0]}`)));
      const records=ready().map(p=>({id:p.id,features:p.features,captureTime:p.captureTime,duplicateSetId:duplicateIds.get(p.id)||null}));
      const groups=await Groups.groupPhotos(records,{previousGroups:reset?[]:state.groups.filter(g=>!g.pending||g.manual),signal:job.controller.signal,onProgress:p=>progress('grouping',p.processed,p.total)});if(!current())return;
      const metrics=new Map();const qualityPhotos=ready();
      for(let index=0;index<qualityPhotos.length;index++){
        if(!current())return;progress('qualityMeasuring',index,qualityPhotos.length);
        try{metrics.set(qualityPhotos[index].id,await measurePhotoQuality(qualityPhotos[index],job.generation,job.controller.signal));}
        catch(error){if(error.name==='AbortError'||!current())return;metrics.set(qualityPhotos[index].id,null);}
        await new Promise(resolve=>setTimeout(resolve,0));
      }
      if(!current())return;
      // Commit IDs/analysis only. File references and the user's Keep choices never come from a snapshot.
      for(const photo of ready()){photo.duplicateSetId=duplicateIds.get(photo.id)||null;photo.duplicateStatus=exact.statuses[photo.id]||'failed';photo.qualityMetrics=metrics.get(photo.id)||null;photo.qualityStatus=photo.qualityMetrics?'ready':'failed';}state.groups=groups;state.analysisMessage='analysisDone';
    }catch(error){if(current())state.analysisMessage=error.name==='AbortError'?'analysisCancelled':'analysisFailed';}
    finally{if(state.analysis===job){state.analysis=null;$('#analysisProgress').hidden=true;render();}}
  }
  function nextUnreviewedGroup(groups,currentId) {
    const current=groups.findIndex(group=>group.id===currentId);
    for(let offset=1;offset<=groups.length;offset++){
      const group=groups[(current+offset)%groups.length];
      if(group.id!==currentId&&!group.reviewed)return group;
    }
    return null;
  }
  function renderReviewNavigation() {
    const groups=state.groups,current=groups.find(group=>group.id===state.groupFilter),reviewed=groups.filter(group=>group.reviewed).length;
    const next=nextUnreviewedGroup(groups,state.groupFilter),busy=!!state.load||!!state.analysis;
    $('#reviewNavigation').hidden=!groups.length;
    setTextIfChanged($('#reviewProgress'),groups.length&&reviewed===groups.length?translate('reviewComplete'):`${reviewed} / ${groups.length} ${translate('reviewProgress')}`);
    $('#reviewStart').hidden=!!current||!next;
    $('#nextUnreviewedButton').disabled=busy||!next;
    $('#reviewAndNextButton').disabled=busy||!current||current.reviewed;
    setTextIfChanged($('#reviewAndNextButton'),translate(next?'reviewAndNext':'reviewLast'));
  }
  function showReviewPhotos() {
    $($('#selectA').disabled?'#slotA':'#selectA').focus({preventScroll:true});
    $('#comparePhotoToastHost').scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
  }
  function goToNextUnreviewedGroup() {
    if(state.load||state.analysis)return;
    const next=nextUnreviewedGroup(state.groups,state.groupFilter);if(!next)return;
    state.groupFilter=next.id;state.active=0;$('#compareZoom').value='fit';render();showReviewPhotos();
  }
  function reviewCurrentGroup() {
    const current=state.groups.find(group=>group.id===state.groupFilter);
    if(state.load||state.analysis||!current||current.reviewed)return;
    const generation=state.generation,sourceId=current.id;
    const result=Groups.editGroups(state.groups,{type:'review',sourceId});
    invalidateSimilarity();state.groupingRevision++;state.groups=result.groups;state.analysisMessage='';
    state.groupFilter=nextUnreviewedGroup(state.groups,sourceId)?.id||sourceId;
    state.active=0;$('#compareZoom').value='fit';render();
    const advanced=state.groupFilter!==sourceId;
    $(advanced?'#comparePhotoToastHost':'#compareReviewToastHost').append($('#appToast'));
    const restore=()=>$($('#selectA').disabled?'#slotA':'#selectA').focus({preventScroll:true});
    showToast(translate('reviewChanged'),{messageKey:'reviewChanged',actionLabel:translate('undo'),duration:7000,onRestoreFocus:restore,onAction:()=>{
      if(state.generation!==generation)return;
      invalidateSimilarity();stopAnalysis();state.groupingRevision++;state.groups=Groups.undoEdit(state.groups,result.patch);
      state.groupFilter=sourceId;state.active=0;$('#compareZoom').value='fit';render();showReviewPhotos();
    }});
    if(advanced)showReviewPhotos();else{restore();revealToast();}
  }
  $('#nextUnreviewedButton').addEventListener('click',goToNextUnreviewedGroup);
  // A double-click must not review the next group before it has been inspected.
  $('#reviewAndNextButton').addEventListener('click',event=>{if(event.detail<=1)reviewCurrentGroup();});
  $('#reviewAndNextButton').addEventListener('keydown',event=>{if(event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault();});
  function refreshGroupDialog(){
    const source=state.groups.find(g=>g.id===$('#sourceGroup').value)||state.groups[0];if(!source)return;
    setOptions($('#groupPhoto'),source.ids.map(id=>[id,byId(id)?.name||id]),$('#groupPhoto').value);
    setOptions($('#targetGroup'),state.groups.filter(g=>g.id!==source.id).map(g=>[g.id,groupLabel(g)]),$('#targetGroup').value);
    $('#splitGroupButton').disabled=source.ids.length<2;$('#moveGroupButton').disabled=state.groups.length<2;$('#mergeGroupButton').disabled=state.groups.length<2;$('#reviewGroupButton').textContent=translate('toggleReviewed')+' · '+translate(source.reviewed?'reviewed':'notReviewed');
  }
  function organizeGroups(){if(state.analysis){stopAnalysis();state.analysisMessage='analysisCancelled';renderGroups();renderSimilarity();renderCompare();}setOptions($('#sourceGroup'),state.groups.map(g=>[g.id,groupLabel(g)]),state.groupFilter||state.groups[0]?.id);refreshGroupDialog();$('#groupDialog').showModal();}
  function editGroup(type){
    invalidateSimilarity();stopAnalysis();const generation=state.generation;const result=Groups.editGroups(state.groups,{type,sourceId:$('#sourceGroup').value,targetId:$('#targetGroup').value,photoId:$('#groupPhoto').value});state.groupingRevision++;state.groups=result.groups;state.analysisMessage='';$('#groupDialog').close();$('#groupToastHost').append($('#appToast'));render();
    const restore=()=>$('#organizeButton').focus({preventScroll:true});showToast(translate('groupChanged'),{messageKey:'groupChanged',actionLabel:translate('undo'),duration:7000,onRestoreFocus:restore,onAction:()=>{if(state.generation!==generation)return;invalidateSimilarity();stopAnalysis();state.groupingRevision++;state.groups=Groups.undoEdit(state.groups,result.patch);render();restore();}});revealToast();
  }
  $('#groupFilter').addEventListener('change',event=>{state.groupFilter=event.target.value;render();});$('#organizeButton').addEventListener('click',organizeGroups);$('#sourceGroup').addEventListener('change',refreshGroupDialog);$('#closeGroupButton').addEventListener('click',()=>$('#groupDialog').close());
  for(const [id,type] of [['splitGroupButton','split'],['moveGroupButton','move'],['mergeGroupButton','merge'],['reviewGroupButton','review']])$('#'+id).addEventListener('click',()=>editGroup(type));
  $('#analyzeButton').addEventListener('click',()=>void analyzePhotos());$('#cancelAnalysisButton').addEventListener('click',()=>{stopAnalysis();state.analysisMessage='analysisCancelled';render();});
  $('#regroupButton').addEventListener('click',async()=>{if(await AppConfirm.ask({title:translate('regroupTitle'),message:translate('regroupMessage'),confirmLabel:translate('analyze'),cancelLabel:translate('cancel')})){dismissMemoUndo();state.groupingRevision++;void analyzePhotos(true);}});
  $('#groupDialog').addEventListener('click',event=>{if(event.target!==event.currentTarget)return;const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)event.currentTarget.close();});
  function invalidateSimilarity(message='similarityChanged',{preserveScope=false}={}){
    const hadWork=!!state.similarity||state.similarityProposals.length>0;
    const job=state.similarity;state.similarity=null;
    if(job){clearTimeout(job.timer);job.controller.abort();job.client?.dispose();}
    state.similarityProposals=[];
    if(!preserveScope)state.similarityScope=null;
    closeSimilarityScope();
    if(hadWork)state.similarityMessage=message;
  }
  function closeSimilarityScope(){
    const draft=state.similarityScopeDraft;state.similarityScopeDraft=null;
    const dialog=$('#similarityScopeDialog');if(dialog.open)dialog.close();
    if(draft){const opener=draft.opener?.isConnected&&!draft.opener.disabled?draft.opener:$('#chooseSimilarityGroupsButton');opener.focus({preventScroll:true});}
  }
  function openSimilarityScope(opener=$('#chooseSimilarityGroupsButton')){
    if(state.load||state.analysis||$('#groupDialog').open)return;
    const eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id));
    invalidateSimilarity('',{preserveScope:true});state.similarityMessage='';
    // Drafting a scope never starts the model or silently takes the first batch.
    state.similarityScopeDraft={groupIds:eligibility.photoCount<=Similarity.CONFIG.maxPhotos?[...eligibility.eligibleGroupIds]:[],generation:state.generation,input:state.inputRevision,groups:state.groupingRevision,opener};
    renderSimilarity();renderSimilarityScope();$('#similarityScopeDialog').showModal();$('#closeSimilarityScopeButton').focus({preventScroll:true});
  }
  function renderSimilarityScope(){
    const draft=state.similarityScopeDraft;if(!draft)return;
    const eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id)),eligibleIds=new Set(eligibility.eligibleGroupIds);
    $('#similarityScopeList').replaceChildren(...state.groups.filter(group=>eligibleIds.has(group.id)).map(group=>{
      const unavailable=group.ids.length>Similarity.CONFIG.maxPhotos,row=el('label','similarity-scope-option'+(unavailable?' is-unavailable':'')),checkbox=el('input');
      checkbox.type='checkbox';checkbox.dataset.groupId=group.id;checkbox.checked=draft.groupIds.includes(group.id);checkbox.disabled=unavailable;
      const image=el('img'),photo=byId(group.ids[0]);image.src=photo.thumbnailUrl;image.alt='';image.loading='lazy';
      const text=el('span','similarity-scope-text');text.append(el('strong','',`${translate(group.ids.length===1?'single':'group')} ${state.groups.indexOf(group)+1} · ${group.ids.length} ${translate('similarityScopePhotos')}`));
      const name=el('span','similarity-scope-name',photo.name);name.title=photo.name;text.append(name);
      if(unavailable)text.append(el('span','similarity-scope-reason',translate('similarityScopeTooLarge')));
      checkbox.addEventListener('change',()=>{if(state.similarityScopeDraft!==draft)return;draft.groupIds=checkbox.checked?[...draft.groupIds,group.id]:draft.groupIds.filter(id=>id!==group.id);renderSimilarityScopeCount();});
      row.append(checkbox,image,text);return row;
    }));
    $('#similarityScopeEmpty').hidden=eligibility.groupCount>0;renderSimilarityScopeCount();
  }
  function renderSimilarityScopeCount(){
    const draft=state.similarityScopeDraft;if(!draft)return;
    const eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id),draft.groupIds);
    $('#similarityScopeCount').textContent=`${eligibility.groupCount} ${translate('similarityScopeGroups')} · ${eligibility.photoCount} / ${Similarity.CONFIG.maxPhotos} ${translate('similarityScopePhotos')}`;
    $('#similarityScopeValidation').textContent=eligibility.reason==='photo-limit'?translate('similarityScopeOverLimit'):eligibility.groupCount<2?translate('similarityScopeNeedGroups'):'';
    $('#searchSimilarityScopeButton').disabled=!eligibility.ok;
  }
  function searchSimilarityScope(){
    const draft=state.similarityScopeDraft;if(!draft||state.load||state.analysis)return;
    if(draft.generation!==state.generation||draft.input!==state.inputRevision||draft.groups!==state.groupingRevision){invalidateSimilarity();renderSimilarity();return;}
    const eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id),state.similarityScopeDraft.groupIds);if(!eligibility.ok)return;
    state.similarityScope=[...eligibility.eligibleGroupIds];closeSimilarityScope();void findSimilarPhotos();
  }
  function renderSimilarity(){
    const allEligible=Similarity.eligibility(state.groups,ready().map(p=>p.id)),eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id),state.similarityScope??undefined);
    $('#similarityTools').hidden=!ready().length;
    $('#findSimilarButton').disabled=!canRunOptionalModels()||!!state.load||!!state.analysis||!!state.similarity||(!eligibility.ok&&eligibility.reason!=='photo-limit');
    $('#chooseSimilarityGroupsButton').disabled=!canRunOptionalModels()||!!state.load||!!state.analysis||!allEligible.groupCount;
    $('#similarityScopeSummary').hidden=!state.similarityScope;$('#similarityScopeSummary').textContent=state.similarityScope?`${translate('similarityScopeSelected')}: ${eligibility.groupCount} ${translate('similarityScopeGroups')} · ${eligibility.photoCount} ${translate('similarityScopePhotos')}`:'';
    $('#similarityLimit').textContent=translate(eligibility.reason==='photo-limit'?'similarityTooMany':eligibility.reason==='too-few-groups'?'similarityTooFew':'similarityLimit');
    $('#similarityProgress').hidden=!state.similarity;
    $('#similarityStatus').textContent=state.similarity?`${translate(state.similarity.phase)} ${state.similarity.done} / ${state.similarity.total}`:'';
    $('#similarityMeter').max=Math.max(1,state.similarity?.total||1);$('#similarityMeter').value=state.similarity?.done||0;
    $('#similarityMessage').textContent=!canRunOptionalModels()?translate('optionalUnavailable'):state.similarityMessage?translate(state.similarityMessage):'';
    $('#dismissSimilarityButton').hidden=!state.similarityProposals.length;
    $('#similarityResults').replaceChildren(...state.similarityProposals.map(proposal=>{
      const card=el('article','similarity-card'),title=el('h4','',`${proposal.photoIds.length} ${translate('loaded')} · ${proposal.groupIds.length} ${translate('group')}`),photos=el('div','similarity-photos');
      for(const id of proposal.photoIds){const photo=byId(id);if(!photo)continue;const button=el('button','similarity-photo');button.type='button';button.dataset.similarityPhotoId=id;button.title=photo.name;button.setAttribute('aria-label',`${translate('view')}: ${photo.name}`);const img=el('img');img.src=photo.thumbnailUrl;img.alt='';button.append(img,el('span','',photo.name));button.addEventListener('click',()=>openPreview(id,button,proposal.photoIds.map(byId).filter(Boolean)));photos.append(button);}
      const apply=el('button','button',translate('similarityApply'));apply.type='button';apply.addEventListener('click',()=>applySimilarityProposal(proposal));card.append(title,photos,apply);return card;
    }));
  }
  async function similarityPixels(photo,job){
    assertCurrent(job.generation,job.controller.signal);const image=new Image();let canvas;
    try{
      await new Promise((resolve,reject)=>{let settled=false;const timer=setTimeout(()=>finish(new Error('Preview decode timeout')),10000),onAbort=()=>finish(new DOMException('Cancelled','AbortError'));function finish(error){if(settled)return;settled=true;clearTimeout(timer);job.controller.signal.removeEventListener('abort',onAbort);image.onload=image.onerror=null;error?reject(error):resolve();}job.controller.signal.addEventListener('abort',onAbort,{once:true});image.onload=()=>finish();image.onerror=()=>finish(new Error('Preview unavailable'));image.src=photo.thumbnailUrl;});
      assertCurrent(job.generation,job.controller.signal);
      const width=image.naturalWidth,height=image.naturalHeight;if(!width||!height||width>512||height>512)throw new Error('Invalid bounded preview');
      canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const context=canvas.getContext('2d',{willReadFrequently:true});if(!context)throw new Error('No preview canvas');
      context.fillStyle='#fff';context.fillRect(0,0,width,height);context.drawImage(image,0,0);const rgba=context.getImageData(0,0,width,height).data,rgb=new Uint8Array(width*height*3);
      for(let p=0,q=0;p<rgba.length;p+=4){rgb[q++]=rgba[p];rgb[q++]=rgba[p+1];rgb[q++]=rgba[p+2];}return{rgb,width,height};
    }finally{image.removeAttribute('src');if(canvas)canvas.width=canvas.height=0;}
  }
  async function findSimilarPhotos(){
    if(state.load||state.analysis||state.similarity||$('#groupDialog').open||$('#similarityScopeDialog').open)return;
    if(!canRunOptionalModels()){renderSimilarity();return;}
    const eligibility=Similarity.eligibility(state.groups,ready().map(p=>p.id),state.similarityScope??undefined);
    if(eligibility.reason==='photo-limit'){openSimilarityScope($('#findSimilarButton'));return;}if(!eligibility.ok)return;
    invalidateFaces();renderCompare();invalidateSimilarity('',{preserveScope:true});state.similarityMessage='';
    const job={controller:new AbortController(),generation:state.generation,input:state.inputRevision,groups:state.groupingRevision,scopeGroupIds:[...eligibility.eligibleGroupIds],client:null,phase:'similarityLoading',done:0,total:eligibility.photoCount};state.similarity=job;
    const current=()=>state.similarity===job&&job.generation===state.generation&&job.input===state.inputRevision&&job.groups===state.groupingRevision&&!job.controller.signal.aborted;
    job.timer=setTimeout(()=>{if(current()){invalidateSimilarity('similarityFailed',{preserveScope:true});render();}},60000);renderSimilarity();
    try{
      const assets=window.StandaloneAssets;
      const [runtimeSource,workerSource,modelText,weights]=await Promise.all([assets.textAsync('tfjs','runtime'),assets.textAsync('embedding-worker','worker'),assets.textAsync('mobilenet-v1','model'),assets.bytesAsync('mobilenet-v1','weights')]);
      if(!current())return;
      job.client=new window.EmbeddingWorkerClient({runtimeSource,workerSource,modelJson:JSON.parse(modelText),weightData:weights.slice().buffer});
      const abort=()=>job.client?.cancel();job.controller.signal.addEventListener('abort',abort,{once:true});
      try{
        await job.client.ready;if(!current())return;job.phase='similarityFinding';renderSimilarity();const records=[];
        for(const id of eligibility.photoIds){
          if(!current())return;const photo=byId(id);if(!photo)throw new Error('Photo changed');
          const pixels=await similarityPixels(photo,job);if(!current())return;
          const result=await job.client.infer(pixels,{signal:job.controller.signal});if(!current())return;
          records.push({id,features:photo.features,embedding:Array.from(result.vector)});job.done++;renderSimilarity();await new Promise(resolve=>setTimeout(resolve,0));
        }
        await job.client.close();if(!current())return;
        const result=Similarity.propose(state.groups,records,{groupIds:job.scopeGroupIds});state.similarityProposals=result.proposals;state.similarityMessage=result.proposals.length?'similarityReady':'similarityNone';
      }finally{job.controller.signal.removeEventListener('abort',abort);}
    }catch(error){if(current())state.similarityMessage=error.name==='AbortError'?'similarityCancelled':'similarityFailed';}
    finally{clearTimeout(job.timer);job.client?.dispose();if(state.similarity===job){state.similarity=null;render();}}
  }
  function applySimilarityProposal(proposal){
    if(state.load||state.analysis||state.similarity)return;
    try{
      const result=Similarity.apply(state.groups,proposal),generation=state.generation;
      invalidateSimilarity('similarityApplied');state.groupingRevision++;state.groups=result.groups;render();
      $('#groupToastHost').append($('#appToast'));$('#organizeButton').focus({preventScroll:true});
      showToast(translate('groupChanged'),{messageKey:'groupChanged',actionLabel:translate('undo'),duration:7000,onRestoreFocus:()=>$('#organizeButton').focus({preventScroll:true}),onAction:()=>{if(state.generation!==generation)return;stopAnalysis();invalidateSimilarity();state.groupingRevision++;state.groups=Groups.undoEdit(state.groups,result.patch);render();$('#organizeButton').focus({preventScroll:true});}});revealToast();
    }catch{invalidateSimilarity('similarityChanged');render();}
  }
  $('#chooseSimilarityGroupsButton').addEventListener('click',event=>openSimilarityScope(event.currentTarget));
  $('#closeSimilarityScopeButton').addEventListener('click',()=>closeSimilarityScope());
  $('#cancelSimilarityScopeButton').addEventListener('click',()=>closeSimilarityScope());
  $('#searchSimilarityScopeButton').addEventListener('click',searchSimilarityScope);
  $('#similarityScopeDialog').addEventListener('cancel',event=>{event.preventDefault();closeSimilarityScope();});
  $('#similarityScopeDialog').addEventListener('click',event=>{if(event.target!==event.currentTarget)return;const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeSimilarityScope();});
  $('#findSimilarButton').addEventListener('click',()=>void findSimilarPhotos());
  $('#cancelSimilarityButton').addEventListener('click',()=>{invalidateSimilarity('similarityCancelled',{preserveScope:true});render();$('#findSimilarButton').focus({preventScroll:true});});
  $('#dismissSimilarityButton').addEventListener('click',()=>{invalidateSimilarity('',{preserveScope:true});state.similarityMessage='';render();$('#findSimilarButton').focus({preventScroll:true});});
  window.addEventListener('pagehide',()=>invalidateSimilarity(''));
  window.addEventListener('pageshow',event=>{if(event.persisted)renderSimilarity();});
  function renderModelLicenses() {
    const {phase,text}=state.modelLicenses;
    $('#modelLicenseText').textContent=phase==='loaded'?text:'';
    $('#modelLicenseStatus').textContent=phase==='loading'?translate('licenseLoading'):phase==='failed'?translate('licenseFailed'):'';
    $('#modelLicenseStatus').hidden=phase==='idle'||phase==='loaded';
    $('#retryModelLicensesButton').hidden=phase!=='failed';
    $('#modelLicenses').setAttribute('aria-busy',String(phase==='loading'));
  }
  async function loadModelLicenses() {
    const licenses=state.modelLicenses;if(licenses.phase==='loaded'||licenses.phase==='loading')return;
    licenses.phase='loading';licenses.text='';renderModelLicenses();
    try{
      const texts=await Promise.all(['mobilenet-v1','face-detection'].flatMap(id=>['notices','license'].map(key=>window.StandaloneAssets.textAsync(id,key))));
      licenses.text=texts.join('\n\n');licenses.phase='loaded';
    }catch{licenses.phase='failed';}
    renderModelLicenses();
  }
  $('#modelLicenses').addEventListener('toggle',()=>{if($('#modelLicenses').open)void loadModelLicenses();});
  $('#retryModelLicensesButton').addEventListener('click',()=>{$('#modelLicenses summary').focus({preventScroll:true});void loadModelLicenses();});

  Object.assign(translations.ja,{
    memoResetKeeps:'保存済みの作業メモは残ります。今の印は自動で記録されません。', memoTitle:'作業メモ', memoSave:'今の選択を記録', memoRestore:'メモを反映', memoDelete:'メモを削除',
    memoNote:'このブラウザーに1件だけ記録できます。写真やファイル名は保存しません。再開するときは、元の写真をもう一度追加してください。',
    memoAvailable:'保存した作業メモを開く', memoExists:'メモがあります。元の写真を追加してから反映できます。',
    memoChecking:'元の写真を照合中', memoEmpty:'まだメモはありません。', memoInvalid:'このメモは読み込めません。選択は変更していません。',
    memoReplace:'前の作業メモを置き換えますか？', memoReplaceNote:'このブラウザーにある前のメモは戻せません。',
    memoSkip:'同じ内容の写真は区別できないため、重複分と、それを含むグループの印は復元できません。',
    memoNoUnique:'すべて同じ内容のコピーと重複しているため、印を復元できません。メモは変更していません。',
    memoUseTitle:'一致した印を追加しますか？', memoUseNote:'今の「残す」と「確認済み」は外しません。グループの構成や作成済みのZIP保存セットも変わりません。',
    memoRemoveTitle:'保存した作業メモを削除しますか？', memoRemoveNote:'メモは元に戻せません。この画面の写真や選択はそのままです。',
    memoDeleted:'メモを削除しました。', memoSaved:'メモに記録しました。', memoApplied:'メモを反映しました。', memoUndone:'メモの反映を取り消しました。',
    memoNoMarks:'追加できる印はありません。', memoChanged:'照合中に写真・選択・メモが変わりました。変更は加えていません。もう一度お試しください。',
    memoDenied:'このブラウザーではメモを保存・読み取りできません。空き容量やサイトの保存設定を確認してください。',
    memoReadError:'原本を読み取れませんでした。メモと選択は変更していません。端末にある元の写真でお試しください。',
    memoNoCrypto:'この環境では元の写真を照合できません。対応ブラウザーで、同じファイルまたはHTTPSの同じアドレスを開いてください。',
    memoLimit:'作業メモは写真10,000枚までです。', memoCancelled:'取り消しました。メモと選択は変更していません。',
    helpSession:'写真と選択は、再読み込み・終了・「最初から」で画面から消えます。「保存」→「作業メモ」で事前に記録した場合だけ、同じブラウザー・アドレスで原本を追加し直して印を戻せます。「最初から」ではメモは消えません。',
    helpWorkMemo:'メモは自動保存されません。内容が一意に一致する写真の「残す」と、メンバー全員が一致するグループの「確認済み」だけを追加します。反映直後の「元に戻す」で、今回追加した印だけを取り消せます。編集した写真・同じ内容のコピーは復元できません。画像・名前・グループ分け自体は保存しません。共有端末では終了後に「メモを削除」を。'
  });
  Object.assign(translations.en,{
    memoResetKeeps:'The saved work memo stays. Current changes are not recorded automatically.', memoTitle:'Work memo', memoSave:'Record current choices', memoRestore:'Apply memo', memoDelete:'Delete memo',
    memoNote:'Keep one memo in this browser. It contains no photos or filenames. To resume, add the original files again.',
    memoAvailable:'Open saved work memo', memoExists:'A memo is saved. Add the original photos again before applying it.',
    memoChecking:'Matching original photos', memoEmpty:'No memo saved yet.', memoInvalid:'This memo cannot be read. Your choices have not changed.',
    memoReplace:'Replace the saved work memo?', memoReplaceNote:'The previous memo in this browser cannot be recovered.',
    memoSkip:'Copies with identical contents cannot be told apart. Their marks and reviews of groups containing them cannot be restored.',
    memoNoUnique:'Every photo has an identical copy. No marks could be restored, so the memo was not changed.',
    memoUseTitle:'Add the matching marks?', memoUseNote:'Existing Keep and Reviewed marks stay in place. This does not regroup photos or change an existing ZIP batch plan.',
    memoRemoveTitle:'Delete the saved work memo?', memoRemoveNote:'The memo cannot be recovered. Photos and choices on this page stay as they are.',
    memoDeleted:'Memo deleted.', memoSaved:'Memo saved.', memoApplied:'Work memo applied.', memoUndone:'Memo changes undone.', memoNoMarks:'No new marks to add.',
    memoChanged:'Photos, choices or the memo changed during matching. Nothing was applied or saved. Try again.',
    memoDenied:'Cannot access or save the memo. Check the available space and browser storage settings.',
    memoReadError:'An original file could not be read. The memo and your choices are unchanged. Try the files saved on your device.',
    memoNoCrypto:'File matching is unavailable here. Use a supported browser and open this file or the same HTTPS address.',
    memoLimit:'Work memos support up to 10,000 photos.', memoCancelled:'Cancelled. The memo and choices are unchanged.',
    helpSession:'Reload, close, or Start over clears photos and choices from the page. Only a work memo recorded beforehand in Save can restore marks after you reopen the same originals at the same address in the same browser. Start over leaves the memo in place.',
    helpWorkMemo:'Memos are never saved automatically. They add Keep marks for unique content matches and Reviewed marks for groups with exactly the same members. Use Undo immediately after applying a memo to remove only the marks it added. Edited files and identical copies cannot be matched. No photos, names or group layout are saved. Delete the memo when finished on a shared device.'
  });
  const memoStorageKey='best-shot-picker.work-memo.v1';
  let memoRaw=null,memoStorageOK=true,memoJob=null,memoMessage='',memoReport=null,memoDone=0;
  function readMemoStorage(){try{memoRaw=localStorage.getItem(memoStorageKey);memoStorageOK=true;}catch{memoRaw=null;memoStorageOK=false;}}
  readMemoStorage();
  function memoSummary(r){
    if(!r)return '';
    if(r.saved)return language==='ja'
      ? `対象 ${r.total}枚（「残す」${r.kept}枚）・確認済み ${r.reviewed}組。重複で照合できない写真：${r.ambiguous}枚。`
      : `${r.total} photos (${r.kept} kept), ${r.reviewed} reviewed groups. Photos excluded from matching as identical copies: ${r.ambiguous}.`;
    return language==='ja'
      ? `メモとの一致 ${r.matched}枚／見つからない ${r.missing}枚／重複で判別不可 ${r.ambiguous}枚。メモにない写真 ${r.extra}枚。新しい印：「残す」${r.keepIds.length}枚、確認済み ${r.reviewIds.length}組（一致しない組 ${r.skippedGroups}）。`
      : `Photos: ${r.matched} matched, ${r.missing} missing, ${r.ambiguous} ambiguous, ${r.extra} new. Groups skipped: ${r.skippedGroups}. New marks: ${r.keepIds.length} Keep, ${r.reviewIds.length} Reviewed.`;
  }
  function renderWorkMemo(){
    const saved=memoRaw!==null,busy=!!memoJob,blocked=busy||!!state.load||!!state.analysis||!ready().length||!memoStorageOK;
    $('#saveMemoButton').disabled=blocked;$('#restoreMemoButton').disabled=blocked||!saved;
    $('#deleteMemoButton').disabled=busy||!saved;$('#cancelMemoButton').hidden=!busy;
    $('#memoAvailable').hidden=!saved;
    const status=!memoStorageOK?'memoDenied':busy?'memoChecking':memoMessage||(saved?'memoExists':'memoEmpty');
    const details=busy?`${memoDone} / ${memoJob.total}`:memoSummary(memoReport);
    setTextIfChanged($('#memoStatus'),status==='memoApplied'?details:[translate(status),details].filter(Boolean).join(' '));
  }
  function showWorkMemo(){
    mobile.showPage('save',{scroll:false});
    $('#workMemo').open=true;
  }
  $('#memoAvailable').addEventListener('click',()=>{
    showWorkMemo();
    const heading=$('#workMemo > summary');
    heading.scrollIntoView({block:'center'});heading.focus({preventScroll:true});
  });
  window.addEventListener('storage',event=>{
    if(event.key!==memoStorageKey&&event.key!==null)return;
    readMemoStorage();memoMessage='';memoReport=null;renderWorkMemo();
  });
  $('#workMemo').addEventListener('toggle',()=>{if($('#workMemo').open&&!memoJob){readMemoStorage();renderWorkMemo();}});
  window.addEventListener('pagehide',()=>memoJob?.controller.abort());
  $('#cancelMemoButton').addEventListener('click',()=>memoJob?.controller.abort());
  const memoAsk=(title,message,button,danger=false)=>AppConfirm.ask({title:translate(title),message,confirmLabel:translate(button),cancelLabel:translate('cancel'),tone:danger?'danger':'default'});
  function dismissMemoUndo(){
    if($('#appToast').dataset.messageKey==='memoApplied')AppToast.dismiss();
    if(memoMessage==='memoApplied'){memoMessage='';memoReport=null;}
  }
  function applyMemoPlan(plan){
    // The plan contains only marks that were off when the user confirmed.
    const reviews=new Set(plan.reviewIds);
    function setMarks(value){
      for(const id of plan.keepIds)byId(id).kept=value;
      if(!reviews.size)return;
      stopAnalysis();invalidateSimilarity();state.groupingRevision++;
      state.groups=state.groups.map(g=>reviews.has(g.id)?{...g,reviewed:value}:g);
    }
    setMarks(true);
    const {generation,inputRevision,groupingRevision}=state;
    memoReport=plan;memoMessage='memoApplied';render();
    showWorkMemo();
    $('#workMemo').append($('#appToast'));
    const restoreFocus=()=>{
      const button=$('#restoreMemoButton');
      const target=button.disabled?$('#workMemo > summary'):button;
      target.focus({preventScroll:true});
      return target;
    };
    showToast(translate('memoApplied'),{
      messageKey:'memoApplied',actionLabel:translate('undo'),duration:7000,onRestoreFocus:restoreFocus,
      onAction:()=>{
        if(generation!==state.generation||inputRevision!==state.inputRevision||groupingRevision!==state.groupingRevision)return;
        setMarks(false);
        memoReport=null;memoMessage='memoUndone';render();
        restoreFocus().scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});
      }
    });
  }
  async function handleWorkMemo(action) {
    if(memoJob || ((state.load||state.analysis||!ready().length)&&action!=='delete'))return;
    readMemoStorage();memoMessage='';memoReport=null;
    if(!memoStorageOK){renderWorkMemo();return;}
    const raw=memoRaw;
    if(action!=='save' && raw===null){renderWorkMemo();return;}
    if(action!=='delete' && (!globalThis.crypto?.subtle || ready().length>10000)){
      memoMessage=ready().length>10000?'memoLimit':'memoNoCrypto';renderWorkMemo();return;
    }
    const photos=ready().map(p=>({id:p.id,file:p.file,kept:p.kept})),groups=state.groups;
    const input=state.inputRevision,generation=state.generation,revision=state.groupingRevision;
    const job={controller:new AbortController(),total:photos.length};memoJob=job;memoDone=0;
    const check=()=>{
      if(job.controller.signal.aborted)throw new Error('memoCancelled');
      if(generation!==state.generation || (action!=='delete' && (state.inputRevision!==input || state.groupingRevision!==revision ||
        groups!==state.groups || state.load || state.analysis)))throw new Error('memoChanged');
    };
    const checkChoices=()=>{check();if(action!=='delete'&&photos.some(p=>byId(p.id)?.kept!==p.kept))throw new Error('memoChanged');};
    const checkStored=()=>{let value;try{value=localStorage.getItem(memoStorageKey);}catch{throw new Error('memoDenied');}
      if(value!==raw){memoRaw=value;throw new Error('memoChanged');}};
    renderWorkMemo();
    try {
      if(action==='delete'){
        if(!await memoAsk('memoRemoveTitle',translate('memoRemoveNote'),'memoDelete',true))return;
        check();checkStored();
        try{localStorage.removeItem(memoStorageKey);}catch{throw new Error('memoDenied');}
        memoRaw=null;memoMessage='memoDeleted';return;
      }
      let memo;
      if(action==='restore'){try{memo=Core.parseWorkMemo(raw);}catch{throw new Error('memoInvalid');}}
      for(const p of photos){
        check();p.key=await Core.workMemoKey(p.file,job.controller.signal);check();memoDone++;renderWorkMemo();
      }
      checkChoices();checkStored();
      if(action==='save'){
        memo=Core.makeWorkMemo(photos,groups);
        const self=Core.planWorkMemo(memo,photos,groups);
        const summary={saved:true,total:photos.length,kept:photos.filter(p=>p.kept).length,reviewed:memo.reviewed.length,ambiguous:self.ambiguous};
        if(!self.matched){memoMessage='memoNoUnique';memoReport=summary;return;}
        if(raw!==null||self.ambiguous){
          const msg=[raw!==null?translate('memoReplaceNote'):'',memoSummary(summary),self.ambiguous?translate('memoSkip'):''].filter(Boolean).join(' ');
          if(!await memoAsk(raw!==null?'memoReplace':'memoSave',msg,'memoSave',raw!==null))return;
        }
        checkChoices();checkStored();const value=JSON.stringify(memo);
        try{localStorage.setItem(memoStorageKey,value);}catch{throw new Error('memoDenied');}
        memoRaw=value;memoMessage='memoSaved';memoReport=summary;
      }else{
        const plan=Core.planWorkMemo(memo,photos,groups);
        if(!plan.keepIds.length&&!plan.reviewIds.length){
          memoReport=plan;memoMessage='memoNoMarks';return;
        }
        if(!await memoAsk('memoUseTitle',memoSummary(plan)+' '+translate('memoUseNote'),'memoRestore'))return;
        checkChoices();checkStored();
        applyMemoPlan(plan);
      }
    }catch(e){
      if(memoJob!==job)return;
      memoReport=null;const allowed=['memoInvalid','memoChanged','memoDenied','memoCancelled'];
      memoMessage=e?.name==='AbortError'?'memoCancelled':allowed.includes(e?.message)?e.message:'memoReadError';
    }finally{
      if(memoJob===job){memoJob=null;renderWorkMemo();
        if(memoMessage==='memoApplied'){$('#appToastAction').focus({preventScroll:true});revealToast();}
        else if(document.activeElement===document.body && $('#workMemo').open)$('#workMemo > summary').focus({preventScroll:true});
      }
    }
  }
  for(const [id,action] of [['saveMemoButton','save'],['restoreMemoButton','restore'],['deleteMemoButton','delete']]){
    $('#'+id).addEventListener('click',()=>void handleWorkMemo(action));
  }

  function failureText(code) { return translate(({UNSUPPORTED_IMAGE:'unsupported',INVALID_IMAGE:'invalid',ANIMATED_IMAGE:'animated',IMAGE_TOO_LARGE:'largeImage',EMPTY:'emptyFile',CANCELLED:'loadCancelled'})[code]||'invalid'); }
  function renderErrors() { $('#errorsPanel').hidden=!state.failures.length;$('#errorsSummary').textContent=`${state.failures.length} ${translate('failed')}`;$('#errorList').replaceChildren(...state.failures.map(item=>el('li','',`${item.file.name}: ${failureText(item.code)}`)));$('#retryButton').disabled=!!state.load; }
  function render() { renderWorkMemo();$('#sessionSummary').textContent=summary();$('#clearButton').disabled=!ready().length&&!state.failures.length&&!state.load;$('#sessionBar').hidden=$('#clearButton').disabled;$('#dropZone').classList.toggle('compact',!!ready().length);renderGroups();renderSimilarity();renderGrid();renderCompare();renderSave();renderErrors();renderPreview();mobile.setEnabled('compare',!!ready().length);syncZoomKeyboard();if(state.load)updateLoadProgress(); }
  function assertCurrent(generation,signal){if(generation!==state.generation||signal.aborted)throw new DOMException('Cancelled','AbortError');}
  async function measurePhotoQuality(photo,generation,signal){
    // Reuse the oriented thumbnail: one small decode and one bounded pixel buffer at a time.
    assertCurrent(generation,signal);const image=new Image();let canvas=null;
    try{
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>finish(new Error('Preview decode timeout')),10000);const onAbort=()=>finish(new DOMException('Cancelled','AbortError'));function finish(error){clearTimeout(timer);signal.removeEventListener('abort',onAbort);image.onload=image.onerror=null;error?reject(error):resolve();}signal.addEventListener('abort',onAbort,{once:true});image.onload=()=>finish();image.onerror=()=>finish(new Error('Preview decode failed'));image.src=photo.thumbnailUrl;});
      assertCurrent(generation,signal);const scale=Math.min(1,Quality.CONFIG.sampleLongEdge/Math.max(image.naturalWidth,image.naturalHeight));canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));const context=canvas.getContext('2d',{willReadFrequently:true});if(!context)throw new Error('No quality canvas');context.drawImage(image,0,0,canvas.width,canvas.height);const metrics=await Quality.measure(context.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);assertCurrent(generation,signal);return metrics;
    }finally{image.src='';if(canvas)canvas.width=canvas.height=1;}
  }
  async function decodePhoto(file,generation,signal) {
    if(!file.size)throw Object.assign(new Error('Empty'),{code:'EMPTY'});
    const header=Core.inspectImageHeader(new Uint8Array(await file.slice(0,512*1024).arrayBuffer()));assertCurrent(generation,signal);
    let url=URL.createObjectURL(file);const image=new Image();let thumbnailUrl=null;
    try{
      await new Promise((resolve,reject)=>{const timer=setTimeout(()=>finish(new Error('Decode timeout')),30000);const onAbort=()=>finish(new DOMException('Cancelled','AbortError'));function finish(error){clearTimeout(timer);signal.removeEventListener('abort',onAbort);image.onload=image.onerror=null;error?reject(error):resolve();}signal.addEventListener('abort',onAbort,{once:true});image.onload=()=>finish();image.onerror=()=>finish(new Error('Decode failed'));image.src=url;});
      assertCurrent(generation,signal);const width=image.naturalWidth,height=image.naturalHeight;if(!width||!height)throw new Error('No dimensions');if(width*height>100000000||width>32768||height>32768)throw Object.assign(new Error('Image too large'),{code:'IMAGE_TOO_LARGE'});
      const scale=Math.min(1,480/Math.max(width,height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));const context=canvas.getContext('2d');if(!context)throw new Error('No canvas');context.drawImage(image,0,0,canvas.width,canvas.height);
      let features=null;try{const sample=document.createElement('canvas');sample.width=9;sample.height=8;const c=sample.getContext('2d',{willReadFrequently:true});c.fillStyle='#fff';c.fillRect(0,0,9,8);c.drawImage(image,0,0,9,8);features=Groups.features(c.getImageData(0,0,9,8).data,9,8,width/height);sample.width=sample.height=1;}catch{/* Analysis failure must not reject a valid photo. */}
      const blob=await new Promise((resolve,reject)=>canvas.toBlob(value=>value?resolve(value):reject(new Error('Thumbnail failed')),'image/png'));canvas.width=canvas.height=1;assertCurrent(generation,signal);thumbnailUrl=URL.createObjectURL(blob);
      return {id:`p${state.nextId++}`,file,name:file.name,size:file.size,mime:header.format,width,height,orientation:header.orientation,thumbnailUrl,kept:false,qualityMetrics:null,qualityStatus:'pending',features,captureTime:header.captureTime||null,duplicateSetId:null,duplicateStatus:'pending',timestamp:file.lastModified,timestampSource:'file-last-modified'};
    }catch(error){if(thumbnailUrl)URL.revokeObjectURL(thumbnailUrl);throw error;}finally{image.src='';URL.revokeObjectURL(url);}
  }
  function updateLoadProgress(){const job=state.load;if(!job)return;$('#loadStatus').textContent=`${translate('loading')} ${job.done} / ${job.total}`;$('#loadMeter').max=Math.max(1,job.total);$('#loadMeter').value=job.done;}
  async function runQueue() {
    if(state.load||!state.queue.length)return;
    const job={controller:new AbortController(),generation:state.generation,done:0,total:state.queue.length};state.load=job;$('#loadProgress').hidden=false;render();
    try{
      while(state.queue.length){assertCurrent(job.generation,job.controller.signal);const file=state.queue.shift();try{const photo=await decodePhoto(file,job.generation,job.controller.signal);assertCurrent(job.generation,job.controller.signal);state.photos.push(photo);photoIndex.set(photo.id,photo);state.groups.push({id:`g-${photo.id}`,ids:[photo.id],manual:false,reviewed:false,pending:true});}catch(error){if(job.generation!==state.generation)break;state.failures.push({file,code:error.name==='AbortError'?'CANCELLED':error.code||'INVALID_IMAGE'});if(error.name==='AbortError')break;}job.done++;render();await new Promise(resolve=>setTimeout(resolve,0));}
    }catch(error){if(error.name!=='AbortError')showToast(translate('invalid'));}
    finally{
      if(job.generation===state.generation){if(job.controller.signal.aborted){state.failures.push(...state.queue.splice(0).map(file=>({file,code:'CANCELLED'})));$('#loadStatus').textContent=translate('cancelled');}else $('#loadStatus').textContent=translate('readFinished');}
      if(state.load===job){state.load=null;$('#loadProgress').hidden=true;render();if(state.photos.length)void analyzePhotos();}
    }
  }
  function addFiles(files){
    const picked=Array.from(files);
    const list=picked.filter(file=>file.size!==0);
    if(list.length<picked.length){
      $('#toastHost').append($('#appToast'));
      showToast(translate('emptyFile'),{messageKey:'emptyFile',duration:7000});
    }
    if(!list.length)return;
    dismissMemoUndo();invalidateFaces();invalidateSimilarity();state.inputRevision++;stopAnalysis();state.queue.push(...list);if(state.load){state.load.total+=list.length;updateLoadProgress();}else void runQueue();}
  function activePhoto(){return byId(state.pair[state.active]);}
  function movePhoto(delta,preview=false){
    const index=compareView.pinned?1:state.active;
    const ids=preview?state.previewIds.filter(byId):comparisonPhotos().map(p=>p.id);
    const next=nextCompareId(ids,preview?state.previewId:state.pair[index],delta,preview?null:compareView.pinned);
    if(!next)return;
    if(preview){state.previewId=next;$('#previewZoom').value='fit';renderPreview();releaseUnusedFullUrls();}
    else{state.active=index;state.pair[index]=next;renderCompare();}
  }
  let previewReturnHost = $('#toastHost'),previewSimilarityReturn=null,previewOpener=null,previewFromSave=false;
  function openPreview(id,opener,candidates){previewOpener=opener;previewFromSave=!!opener.closest('#savePage');previewSimilarityReturn=opener.dataset.similarityPhotoId||null;previewReturnHost=(previewSimilarityReturn?$('#groupToastHost'):null)||opener.closest('.photo-card')?.querySelector('.photo-info') || (opener.closest('#savePage') ? $('#saveToastHost') : document.querySelector(`[data-slot="${state.active}"]`)) || $('#toastHost');if(!byId(id))return;state.previewIds=candidates.map(p=>p.id);if(!state.previewIds.includes(id))state.previewIds=[id,...state.previewIds];state.previewId=id;$('#previewZoom').value='fit';renderPreview();if(!$('#previewDialog').open)$('#previewDialog').showModal();$('#previewToastHost').append($('#appToast'));syncZoomKeyboard();}
  function renderPreview(){const photo=byId(state.previewId);if(!photo)return;$('#previewName').textContent=photo.name;renderPhotoQuality($('#qualityPreview'),photo,true);const img=$('#previewImage');const url=getFullUrl(photo);if(img.src!==url){img.src=url;$('#previewViewport').scrollTo(0,0);}img.alt=photo.name;zoomImage(img,$('#previewViewport'),photo,$('#previewZoom').value);$('#previewKeep').textContent=translate(photo.kept?'kept':'keep');$('#previewKeep').setAttribute('aria-pressed',String(photo.kept));$('#previewPrevious').disabled=state.previewIds.filter(byId).length<2;$('#previewNext').disabled=state.previewIds.filter(byId).length<2;}
  function zipFailureDetails(error, stage) {
    const code=error?.code==='ZIP_READ_FAILED'?'ZIP_READ_FAILED':error?.code==='ZIP_BUILD_FAILED'?'ZIP_BUILD_FAILED':stage==='link'?'ZIP_LINK_FAILED':stage==='download'?'ZIP_DOWNLOAD_FAILED':'ZIP_PREPARE_FAILED';
    const names=['NotReadableError','NotFoundError','SecurityError','AbortError','QuotaExceededError','TypeError','RangeError','INVALID_FILE'];
    const reason=names.includes(error?.reason)?error.reason:names.includes(error?.name)?error.name:'Error';
    const detail={code,reason};
    if(code==='ZIP_READ_FAILED'&&Number.isInteger(error.fileIndex)&&Number.isInteger(error.totalFiles)&&error.fileIndex>=0&&error.fileIndex<error.totalFiles){detail.fileIndex=error.fileIndex;detail.totalFiles=error.totalFiles;}
    return detail;
  }
  function zipFailureMessage(detail) {
    const key={ZIP_READ_FAILED:'zipReadFailed',ZIP_BUILD_FAILED:'zipBuildFailed',ZIP_LINK_FAILED:'zipLinkFailed',ZIP_DOWNLOAD_FAILED:'zipDownloadFailed'}[detail.code]||'zipFailed';
    const position=Number.isInteger(detail.fileIndex)?` · ${translate('zipReadPosition')} ${detail.fileIndex+1} / ${detail.totalFiles}`:'';
    return `${translate(key)} (${detail.code} / ${detail.reason}${position})`;
  }
  function setExportMessage(key, failure=null){state.exportFailure=failure;$('#exportResult').dataset.messageKey=key;$('#exportResult').textContent=failure?zipFailureMessage(failure):key?translate(key):'';}
  async function exportZip(){if(state.exporting||state.zipBatches||state.zipPlanning||!kept().length)return;const files=kept().map(photo=>photo.file);const job={controller:new AbortController(),generation:state.generation};state.exporting=job;const name=Core.zipFilename(outputFilename.value,defaultZipName()+'.zip');outputFilename.value=name.replace(/\.zip$/i,'');setExportMessage('');$('#exportProgress').hidden=false;$('#exportMeter').value=0;renderSave();let failureStage='build';
    try{const blob=await Core.createZip(files,{signal:job.controller.signal,onProgress:progress=>{if(state.exporting!==job||job.generation!==state.generation)return;$('#exportMeter').max=Math.max(1,progress.totalBytes);$('#exportMeter').value=progress.processedBytes;$('#exportStatus').textContent=`${translate('exporting')} ${progress.completedFiles} / ${progress.totalFiles}`;}});assertCurrent(job.generation,job.controller.signal);failureStage='link';const url=URL.createObjectURL(blob);state.downloadUrls.add(url);failureStage='download';const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();state.ordinaryDownloadPending=true;setTimeout(()=>{URL.revokeObjectURL(url);state.downloadUrls.delete(url);},60000);setExportMessage('exportDone');}
    catch(error){if(job.generation===state.generation){if(error.name==='AbortError'||error.code==='ZIP_LIMIT')setExportMessage(error.name==='AbortError'?'exportCancelled':'zipLimit');else setExportMessage('',zipFailureDetails(error,failureStage));}}
    finally{if(state.exporting===job){state.exporting=null;$('#exportProgress').hidden=true;renderSave();}}
  }
  function canDownloadSelectionList(){
    const batch=state.zipBatches;
    if(state.load||state.zipPlanning||state.selectionListDownloading||batch?.closing)return false;
    if(state.exporting&&state.exporting.batch!==batch)return false;
    if(batch)return true;
    return $('#zipMode').value==='single'&&kept().length>0;
  }
  function renderSelectionList(){
    const batch=state.zipBatches,enabled=canDownloadSelectionList();
    const key=batch?'selectionListBatch':$('#zipMode').value==='batches'?'selectionListNeedPlan':'selectionListCurrent';
    $('#selectionListSummary').textContent=translate(key);
    $('#downloadSelectionJsonButton').disabled=!enabled;$('#downloadSelectionCsvButton').disabled=!enabled;
    $('#selectionListResult').textContent=state.selectionListStatus?translate(state.selectionListStatus):'';
  }
  function downloadSelectionList(format){
    if(!canDownloadSelectionList()||!['json','csv'].includes(format))return;
    state.selectionListDownloading=true;state.selectionListStatus='';renderSelectionList();
    let url=null;
    try{
      // Capture only metadata from the exact planned selection. No image-byte reads.
      const batch=state.zipBatches,plan=batch?batch.plan:Core.planZipBatches(kept().map(photo=>photo.file),{maxBytes:0xfffffffe});
      const list=Core.createSelectionList(plan,batch?batch.name:Core.zipFilename(outputFilename.value,defaultZipName()+'.zip'),batch?'zip_batch_plan':'current_keep');
      const text=Core.serializeSelectionList(list,format),name=Core.selectionListFilename($('#selectionListName').value||defaultZipName(),format);
      const blob=new Blob([text],{type:format==='json'?'application/json;charset=utf-8':'text/csv;charset=utf-8'});
      url=URL.createObjectURL(blob);state.selectionListUrls.add(url);
      const anchor=document.createElement('a');anchor.href=url;anchor.download=name;document.body.append(anchor);anchor.click();anchor.remove();
      const requestedUrl=url;setTimeout(()=>{URL.revokeObjectURL(requestedUrl);state.selectionListUrls.delete(requestedUrl);},60000);
      state.selectionListStatus='selectionListDone';
    }catch(error){
      if(url){URL.revokeObjectURL(url);state.selectionListUrls.delete(url);}
      state.selectionListStatus=error.code==='ZIP_LIMIT'?'selectionListLimit':'selectionListFailed';
    }finally{
      renderSelectionList();setTimeout(()=>{state.selectionListDownloading=false;renderSelectionList();},500);
    }
  }
  $('#downloadSelectionJsonButton').addEventListener('click',()=>downloadSelectionList('json'));
  $('#downloadSelectionCsvButton').addEventListener('click',()=>downloadSelectionList('csv'));
  function renderZipBatches() {
    const batch=state.zipBatches,mode=$('#zipMode').value==='batches';
    $('#zipMode').disabled=!!batch||!!state.exporting||state.zipPlanning;
    $('#zipBatchOptions').hidden=!mode;$('#downloadButton').hidden=mode;
    $('#zipBatchSize').disabled=!!batch||!!state.exporting||state.zipPlanning;
    outputFilename.disabled=!!batch||!!state.exporting||state.zipPlanning;
    $('#planZipBatchesButton').hidden=!!batch;
    $('#planZipBatchesButton').disabled=!kept().length||!$('#zipBatchSize').value||!!state.exporting||state.zipPlanning;
    $('#zipBatchPanel').hidden=!batch;
    const error=state.zipPlanError;
    $('#zipBatchError').textContent=error?error.code==='ZIP_FILE_TOO_LARGE'?`${translate('zipTooLarge')} ${error.name} (${error.requiredBytes} ${translate('zipBytes')}). ${translate('zipTooLargeHelp')}`:translate('zipPlanInvalid'):'';
    if(!batch)return;
    const part=batch.plan.batches[batch.index];
    $('#zipBatchSummary').textContent=`${translate('zipPlanLabel')}: ${batch.plan.totalFiles} ${translate('zipFiles')} · ${batch.plan.batches.length} ${translate('zipArchives')} · ${batch.plan.estimatedBytes.toLocaleString(language)} ${translate('zipBytes')}`;
    $('#zipBatchCurrent').textContent=`${translate('zipPart')} ${batch.index+1} / ${batch.plan.batches.length}: ${Core.zipBatchFilename(batch.name,batch.index,batch.plan.batches.length)} · ${part.totalFiles} ${translate('zipFiles')} · ${part.estimatedBytes.toLocaleString(language)} ${translate('zipBytes')}`;
    $('#zipBatchStatus').textContent=batch.phase==='failed'&&batch.failure?zipFailureMessage(batch.failure):translate(({planned:'zipPrepare',building:'exporting',ready:'zipReady',requested:'zipRequested',cancelled:'zipCancelled',failed:'zipFailed'})[batch.phase]);
    $('#prepareZipBatchButton').hidden=!['planned','cancelled','failed'].includes(batch.phase);
    $('#prepareZipBatchButton').disabled=batch.closing;
    $('#downloadZipBatchButton').hidden=batch.phase!=='ready';
    $('#retryZipBatchDownloadButton').hidden=batch.phase!=='requested';
    $('#zipBatchDuplicateNote').hidden=batch.phase!=='requested';
    $('#nextZipBatchButton').hidden=batch.phase!=='requested'||batch.index===batch.plan.batches.length-1;
    $('#finishZipBatchesButton').hidden=batch.phase!=='requested'||batch.index!==batch.plan.batches.length-1;
    $('#closeZipBatchesButton').disabled=batch.closing;
    const list=$('#zipBatchList');
    if(list.dataset.plan!==batch.token+language){
      list.replaceChildren(...batch.plan.batches.map((part,index)=>{
        const item=el('li'),detail=el('details'),summary=el('summary');
        summary.textContent=`${Core.zipBatchFilename(batch.name,index,batch.plan.batches.length)} · ${part.totalFiles} ${translate('zipFiles')} · ${part.estimatedBytes.toLocaleString(language)} ${translate('zipBytes')}`;
        const names=el('ul');part.names.forEach(name=>names.append(el('li','',name)));detail.append(summary,names);item.append(detail);return item;
      }));list.dataset.plan=batch.token+language;
    }
  }
  function releaseZipBatch(batch){
    if(batch.url){URL.revokeObjectURL(batch.url);state.downloadUrls.delete(batch.url);batch.url=null;}
    batch.blob=null;
  }
  function disposeZipBatches(){
    const batch=state.zipBatches;if(!batch)return;
    batch.controller?.abort();releaseZipBatch(batch);state.zipBatches=null;
    if(state.exporting?.batch===batch){state.exporting=null;$('#exportProgress').hidden=true;}
  }
  async function planZipBatches(){
    if(state.zipBatches||state.exporting||state.zipPlanning||!kept().length)return;
    const capacity=Number($('#zipBatchSize').value)*1048576;
    if(![32,64,128,256,512].includes(capacity/1048576)){state.zipPlanError={code:'INVALID'};renderSave();return;}
    const generation=state.generation;
    state.zipPlanning=true;renderSave();
    try{
      if(state.downloadUrls.size||state.ordinaryDownloadPending){
        const confirmed=await AppConfirm.ask({title:translate('zipCloseTitle'),message:translate('zipPreviousDownload'),confirmLabel:translate('confirmAction'),cancelLabel:translate('cancel')});
        if(!confirmed||generation!==state.generation)return;
        state.downloadUrls.forEach(url=>URL.revokeObjectURL(url));state.downloadUrls.clear();state.ordinaryDownloadPending=false;
      }
      if(generation!==state.generation)return;
      const files=kept().map(photo=>photo.file),plan=Core.planZipBatches(files,{maxBytes:capacity});
      state.zipBatches={plan,index:0,phase:'planned',name:Core.zipFilename(outputFilename.value,defaultZipName()+'.zip'),generation,token:String(++zipPlanSequence),blob:null,url:null,controller:null,closing:false};
      state.zipPlanError=null;setExportMessage('');$('#zipBatchList').dataset.plan='';
    }catch(error){state.zipPlanError={code:error.code,name:error.fileName||error.originalName||kept()[error.fileIndex]?.name||'',requiredBytes:error.requiredBytes};}
    finally{state.zipPlanning=false;renderSave();if(state.zipBatches)$('#prepareZipBatchButton').focus({preventScroll:true});}
  }
  let zipPlanSequence=0;
  async function prepareZipBatch(){
    const batch=state.zipBatches;
    if(!batch||batch.closing||state.exporting||!['planned','failed','cancelled'].includes(batch.phase))return;
    releaseZipBatch(batch);batch.failure=null;let failureStage='build';const controller=new AbortController(),job={controller,generation:batch.generation,batch};batch.controller=controller;batch.phase='building';state.exporting=job;
    $('#exportProgress').hidden=false;$('#exportMeter').value=0;renderSave();$('#cancelExportButton').focus({preventScroll:true});
    try{
      const blob=await Core.createZipBatch(batch.plan,batch.index,{signal:controller.signal,onProgress:progress=>{
        if(state.zipBatches!==batch||state.exporting!==job||batch.generation!==state.generation)return;
        $('#exportMeter').max=Math.max(1,progress.totalBytes);$('#exportMeter').value=progress.processedBytes;$('#exportStatus').textContent=`${translate('exporting')} ${progress.completedFiles} / ${progress.totalFiles}`;
      }});
      assertCurrent(batch.generation,controller.signal);if(state.zipBatches!==batch||state.exporting!==job)return;
      failureStage='link';batch.blob=blob;batch.url=URL.createObjectURL(blob);state.downloadUrls.add(batch.url);batch.phase='ready';
    }catch(error){if(state.zipBatches===batch&&batch.generation===state.generation){releaseZipBatch(batch);batch.phase=error.name==='AbortError'?'cancelled':'failed';batch.failure=batch.phase==='failed'?zipFailureDetails(error,failureStage):null;}}
    finally{const restoreFocus=document.activeElement===$('#cancelExportButton');if(state.exporting===job){state.exporting=null;$('#exportProgress').hidden=true;}if(state.zipBatches===batch){batch.controller=null;renderSave();if(restoreFocus)$(batch.phase==='ready'?'#downloadZipBatchButton':'#prepareZipBatchButton').focus({preventScroll:true});}}
  }
  function downloadZipBatch(repeat=false){
    const batch=state.zipBatches;if(!batch||batch.closing||!batch.url||batch.phase!==(repeat?'requested':'ready'))return;
    if(repeat&&batch.redownloadPending)return;
    batch.phase='requested';batch.redownloadPending=true;renderSave();
    const anchor=document.createElement('a');anchor.href=batch.url;anchor.download=Core.zipBatchFilename(batch.name,batch.index,batch.plan.batches.length);document.body.append(anchor);anchor.click();anchor.remove();
    $('#retryZipBatchDownloadButton').disabled=true;
    setTimeout(()=>{batch.redownloadPending=false;if(state.zipBatches===batch)$('#retryZipBatchDownloadButton').disabled=false;},500);
    $(batch.index===batch.plan.batches.length-1?'#finishZipBatchesButton':'#nextZipBatchButton').focus({preventScroll:true});
  }
  function advanceZipBatch(){
    const batch=state.zipBatches;if(!batch||batch.closing||batch.phase!=='requested')return;
    releaseZipBatch(batch);
    if(batch.index===batch.plan.batches.length-1){state.zipBatches=null;setExportMessage('zipConfirmed');renderSave();$('#planZipBatchesButton').focus({preventScroll:true});return;}
    batch.index++;batch.phase='planned';renderSave();$('#prepareZipBatchButton').focus({preventScroll:true});
  }
  async function closeZipBatches(){
    const batch=state.zipBatches;if(!batch||batch.closing)return;batch.closing=true;renderSave();
    const confirmed=!batch.url||await AppConfirm.ask({title:translate('zipCloseTitle'),message:translate('zipCloseMessage'),confirmLabel:translate('zipClose'),cancelLabel:translate('cancel')});
    if(state.zipBatches!==batch)return;
    batch.closing=false;if(confirmed){disposeZipBatches();setExportMessage('exportCancelled');}
    renderSave();$(confirmed?'#planZipBatchesButton':'#closeZipBatchesButton').focus({preventScroll:true});
  }
  $('#zipMode').addEventListener('change',()=>{state.zipPlanError=null;renderSave();});
  $('#zipBatchSize').addEventListener('change',()=>{state.zipPlanError=null;renderSave();});
  $('#planZipBatchesButton').addEventListener('click',()=>void planZipBatches());
  $('#prepareZipBatchButton').addEventListener('click',()=>void prepareZipBatch());
  $('#downloadZipBatchButton').addEventListener('click',()=>downloadZipBatch());
  $('#retryZipBatchDownloadButton').addEventListener('click',()=>downloadZipBatch(true));
  $('#nextZipBatchButton').addEventListener('click',advanceZipBatch);$('#finishZipBatchesButton').addEventListener('click',advanceZipBatch);
  $('#closeZipBatchesButton').addEventListener('click',()=>void closeZipBatches());
  function resetSession(){ memoJob?.controller.abort();memoJob=null;memoMessage='';memoReport=null;$('#workMemo').open=false;for(const id of ['#pickerOptions','#groupBreakdown','#similarityTools'])$(id).open=false;state.selectionListStatus='';disposeZipBatches();state.zipPlanError=null; invalidateFaces();invalidateSimilarity('');state.similarityMessage='';$('#toastHost').append($('#appToast'));stopAnalysis();state.qualityResults.clear();state.groups=[];state.groupFilter='';state.analysisMessage='';state.inputRevision++;state.groupingRevision++;if($('#groupDialog').open)$('#groupDialog').close();state.generation++;state.load?.controller.abort();state.exporting?.controller.abort();state.load=null;state.exporting=null;state.queue=[];state.photos.forEach(photo=>URL.revokeObjectURL(photo.thumbnailUrl));state.photos=[];photoIndex.clear();photoGroups.clear();groupPositions.clear();cardViews.clear();keyedRows=new WeakMap();qualityViews=new WeakMap();state.failures=[];state.pair=[null,null];state.previewId=null;state.previewIds=[];state.fullUrls.forEach(url=>URL.revokeObjectURL(url));state.fullUrls.clear();$('#photoGrid').replaceChildren();$('#selectA').replaceChildren();$('#selectB').replaceChildren();['#imageA','#imageB','#previewImage'].forEach(selector=>$(selector).removeAttribute('src'));$('#loadProgress').hidden=true;$('#exportProgress').hidden=true;setExportMessage('');if($('#previewDialog').open)$('#previewDialog').close();AppToast.dismiss();mobile.showPage('photos');render();}
  const pickerOptions=$('#pickerOptions'),pickerToggle=pickerOptions.querySelector('summary');
  function closeImportOptions(focusToggle=false){if(!pickerOptions.open)return;pickerOptions.open=false;if(focusToggle)pickerToggle.focus();}
  function chooseImportInput(selector){closeImportOptions(true);$(selector).click();}
  pickerOptions.addEventListener('keydown',event=>{if(event.key==='Escape'&&pickerOptions.open){event.preventDefault();event.stopPropagation();closeImportOptions(true);}});
  pickerOptions.addEventListener('focusout',event=>{if(event.relatedTarget&&!pickerOptions.contains(event.relatedTarget))closeImportOptions();});
  document.addEventListener('click',event=>{if(!pickerOptions.contains(event.target))closeImportOptions();});
  $('#addButton').addEventListener('click',()=>$('#fileInput').click());$('#fileInput').addEventListener('change',event=>{addFiles(event.target.files);event.target.value='';});$('#folderButton').hidden=!('webkitdirectory' in document.createElement('input'));$('#folderButton').addEventListener('click',()=>chooseImportInput('#folderInput'));$('#folderInput').addEventListener('change',event=>{addFiles(event.target.files);event.target.value='';});$('#fileFallbackButton').addEventListener('click',()=>chooseImportInput('#fileFallbackInput'));$('#fileFallbackInput').addEventListener('change',event=>{addFiles(event.target.files);event.target.value='';});
  const drop=$('#dropZone');['dragenter','dragover'].forEach(type=>drop.addEventListener(type,event=>{event.preventDefault();drop.classList.add('drag-over');}));['dragleave','drop'].forEach(type=>drop.addEventListener(type,()=>drop.classList.remove('drag-over')));drop.addEventListener('drop',event=>{event.preventDefault();addFiles(event.dataTransfer.files);});window.addEventListener('dragover',event=>event.preventDefault());window.addEventListener('drop',event=>event.preventDefault());
  $('#cancelLoadButton').addEventListener('click',()=>state.load?.controller.abort());$('#retryButton').addEventListener('click',()=>{const files=state.failures.map(item=>item.file);state.failures=[];addFiles(files);});$('#cancelExportButton').addEventListener('click',()=>state.exporting?.controller.abort());$('#downloadButton').addEventListener('click',exportZip);
  $('#clearButton').addEventListener('click',async()=>{if(await AppConfirm.ask({title:translate('clearTitle'),message:translate('clearMessage')+(memoRaw!==null?' '+translate('memoResetKeeps'):'')+(state.zipBatches?.url?' '+translate('zipCloseMessage'):''),confirmLabel:translate('clearAction'),cancelLabel:translate('cancel'),tone:'danger'}))resetSession();});
  $('#linkComparePosition').addEventListener('change',event=>{
    compareView.linked=event.target.checked;compareView.offsets=[null,null];
    if(compareView.linked){trackCompareScroll(state.active,true);syncComparePosition();}
  });
  ['A','B'].forEach((slot,index)=>$('#viewport'+slot).addEventListener('scroll',()=>trackCompareScroll(index),{passive:true}));
  $('#pinCompareA').addEventListener('change',event=>{
    if(event.target.checked&&(!state.pair[0]||!state.pair[1]||state.pair[0]===state.pair[1]))return;
    compareView.pinned=event.target.checked?state.pair[0]:null;compareView.pinNotice=null;renderCompare();
  });
  $('#promoteCompareB').addEventListener('click',()=>{
    const [a,b]=state.pair;
    if(!compareView.pinned||a!==compareView.pinned||!b||a===b||!comparisonPhotos().some(p=>p.id===b))return;
    state.pair=[b,a];compareView.pinned=b;state.active=0;renderCompare();
  });
  ['A','B'].forEach((slot,index)=>{$(`#slot${slot}`).addEventListener('click',()=>{state.active=index;renderCompare();});$(`#select${slot}`).addEventListener('change',event=>{const id=event.target.value;
      if((compareView.pinned&&(index===0||id===compareView.pinned))||!comparisonPhotos().some(p=>p.id===id))return;
      state.active=index;state.pair[index]=id;renderCompare();});$(`#keep${slot}`).addEventListener('click',()=>{state.active=index;selectPhoto(byId(state.pair[index]));});});$('#compareZoom').addEventListener('change',()=>{state.faceSelected=[null,null];state.faceWhole=[false,false];renderCompare();});$('#previousButton').addEventListener('click',()=>movePhoto(-1));$('#nextButton').addEventListener('click',()=>movePhoto(1));$('#openPreviewButton').addEventListener('click',event=>openPreview(state.pair[state.active],event.currentTarget,comparisonPhotos()));$('#previewPrevious').addEventListener('click',()=>movePhoto(-1,true));$('#previewNext').addEventListener('click',()=>movePhoto(1,true));$('#previewKeep').addEventListener('click',()=>selectPhoto(byId(state.previewId)));$('#previewZoom').addEventListener('change',renderPreview);
  $('#languageButton').addEventListener('click',()=>{language=language==='ja'?'en':'ja';writeStorage(storageKeys.language,language);applyLanguage();});$('#helpButton').addEventListener('click',()=>$('#helpDialog').showModal());$('#closeHelpButton').addEventListener('click',()=>$('#helpDialog').close());$('#closePreviewButton').addEventListener('click',()=>$('#previewDialog').close());
  [$('#helpDialog'),$('#previewDialog')].forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}));$('#previewDialog').addEventListener('close',()=>{const hadPreview=!!state.previewId;state.previewId=null;$('#previewImage').removeAttribute('src');const toast=$('#appToast');(previewReturnHost.isConnected ? previewReturnHost : $('#toastHost')).append(toast);if(hadPreview&&toast.classList.contains('show'))revealToast();releaseUnusedFullUrls();if(previewSimilarityReturn){const button=[...document.querySelectorAll('.similarity-photo')].find(n=>n.dataset.similarityPhotoId===previewSimilarityReturn);(button||(!$('#findSimilarButton').disabled?$('#findSimilarButton'):$('#addButton'))).focus({preventScroll:true});previewSimilarityReturn=null;}else if(hadPreview&&previewFromSave&&!previewOpener?.isConnected){const target=$('#selectedList button')||(!outputFilename.disabled?outputFilename:$('#selectionListOptions > summary'));target.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});target.focus({preventScroll:true});}previewOpener=null;previewFromSave=false;syncZoomKeyboard();});
  document.addEventListener('keydown',event=>{if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;if(event.target.closest('input,textarea,select,[contenteditable="true"],.image-viewport'))return;if($('#helpDialog').open||$('#appConfirmDialog').open||$('#groupDialog').open||$('#similarityScopeDialog').open)return;const preview=$('#previewDialog').open;if(!preview&&window.matchMedia('(max-width:600px)').matches&&mobile.currentPage()!=='compare')return;if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();movePhoto(event.key==='ArrowLeft'?-1:1,preview);}else if(event.key==='Enter'&&!event.target.closest('button,a,summary')){event.preventDefault();selectPhoto(preview?byId(state.previewId):activePhoto());}});
  window.addEventListener('beforeunload',event=>{if(state.photos.length||state.load||state.exporting){event.preventDefault();event.returnValue='';}});
  window.addEventListener('pagehide',event=>{if(event.persisted)return;disposeZipBatches();stopAnalysis();state.load?.controller.abort();state.exporting?.controller.abort();state.photos.forEach(photo=>URL.revokeObjectURL(photo.thumbnailUrl));state.fullUrls.forEach(url=>URL.revokeObjectURL(url));state.downloadUrls.forEach(url=>URL.revokeObjectURL(url));state.selectionListUrls.forEach(url=>URL.revokeObjectURL(url));state.selectionListUrls.clear();});
  applyLanguage();
})();
