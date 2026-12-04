const convertHtmlToXmlFormat = require("./convertHtmlToXml");
const {
  buildCleanInsertSql,
  buildQuestionData,
} = require("./questionTemplate");

function normalizeDragZone(dragZone) {
  if (dragZone && typeof dragZone === "object" && !Array.isArray(dragZone)) {
    const entries = Object.entries(dragZone).map(([key, value]) => ({
      key: String(key),
      value: String(value),
    }));
    return {
      entries,
      values: entries.map((e) => e.value),
      labels: entries.map((e) => e.value),
    };
  }
  const values = String(dragZone || "")
    .split("|")
    .map((s) => s.trim())
    .filter(Boolean);
  return {
    entries: values.map((v, i) => ({ key: String(i + 1), value: v })),
    values,
    labels: values,
  };
}

function parseAnswerMap(rawCorrect) {
  const answerMap = {};
  if (rawCorrect && typeof rawCorrect === "string") {
    rawCorrect.split(";").forEach((item) => {
      const parts = item.split(":");
      if (parts.length === 2) {
        answerMap[parts[0].trim()] = parts[1].trim();
      }
    });
  }
  return answerMap;
}

function resolveSource(answerValue, dz) {
  if (answerValue == null || answerValue === "") return { idx: 0, text: "" };
  const str = String(answerValue).trim();
  if (/^\d+$/.test(str)) {
    const idx = parseInt(str, 10);
    if (idx >= 1 && idx <= dz.values.length) return { idx, text: dz.values[idx - 1] };
  }
  const byKey = dz.entries.findIndex((e) => e.key === str);
  if (byKey !== -1) return { idx: byKey + 1, text: dz.values[byKey] };
  const byVal = dz.values.indexOf(str);
  if (byVal !== -1) return { idx: byVal + 1, text: dz.values[byVal] };
  return { idx: 0, text: str };
}

function processToUpdateData(q) {
  const dz = normalizeDragZone(q.dragZone);
  const sourceValues = dz.values;
  const targetLetters = ["a", "b", "c", "d", "e", "f"];

  const cid = `${q.productcode}_${q.resourceid}_a${q.qNumber}_ans01`;
  const dynamicQname = `a${q.qNumber}`;
  const multipledrag = q.multipledrag !== undefined ? !(q.multipledrag === false || q.multipledrag === "false") : true;
  const multipledrop = q.multipledrop !== undefined ? !(q.multipledrop === false || q.multipledrop === "false") : true;
  const removeitemafterdrag = !multipledrag;

  const dropKeys = Object.keys(q.dropZone || {});

  const answerMap = parseAnswerMap(q.correctanswer ?? q.correctAnswer);

  const sourceItemsHtml = sourceValues
    .map((val, i) => `<div idx="${i + 1}">${val}</div>`)
    .join("\n");

  const targetItemsHtml = dropKeys
    .map((key, i) => `<div idx="${targetLetters[i]}">${q.dropZone[key]}</div>`)
    .join("\n");

  const correctanswertexthtml = dropKeys
    .map((key) => {
      const questionText = q.dropZone[key];
      const resolved = resolveSource(answerMap[key], dz);
      return `${questionText} : ${resolved.text}`;
    })
    .join("<br/>");

  const valuesArray = dropKeys.map((key, index) => {
    const resolved = resolveSource(answerMap[key], dz);
    return `${targetLetters[index]}:${resolved.idx}`;
  });

  let contentHtml = q.contentHtml || "";
  const htmlOutput = `
        <div class="question-questionStem question-questionStem-1-column">
        <div class="question-stem-content">
        ${contentHtml}
        <div cid="${cid}"
            ctype="Drag_n_Drop"
            multipledrag="${multipledrag}"
            multipledrop="${multipledrop}"
            qname="${dynamicQname}"
            removeitemafterdrag="${removeitemafterdrag}"
            subtype="">

        <div subid="sourceItems">
        ${sourceItemsHtml}
        </div>

        <div subid="targetItems">
        ${targetItemsHtml}
        </div>
        </div>
        </div>
        </div>`;

  const correctanswer = {
    comps: [
      {
        id: cid,
        value: valuesArray.join(";"),
        type: "Drag_n_Drop",
        sourceBrand: "PIM26",
      },
    ],
  };

  const componentgradingrules = {
    test: null,
    scoringGroups: [
      {
        componentGradingRules: [
          {
            componentId: cid,
            componentType: "Drag_n_Drop",
            componentSubtype: null,
            autoScore: true,
            rubricRule: null,
          },
        ],
        maxScore: 1,
      },
    ],
  };

  const questionxml = convertHtmlToXmlFormat(htmlOutput.trim());
  return { questionxml, correctanswer, correctanswertexthtml, componentgradingrules };
}

function generate(questionsList) {
  if (!Array.isArray(questionsList)) {
    questionsList = [questionsList];
  }
  let fileContent = "";

  questionsList.forEach((q) => {
    const { questionxml, correctanswer, correctanswertexthtml, componentgradingrules } =
      processToUpdateData(q);

    const questionData = buildQuestionData({
      questionxml,
      correctanswer,
      questionnumber: q.qNumber,
      correctanswertexthtml,
      componentgradingrules,
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linktoquestion: q.linkToQuestion,
    });

    fileContent += buildCleanInsertSql("question", questionData) + "\n";
  });

  return fileContent;
}

function getUpdateData(q) {
  return processToUpdateData(q);
}

function generateParts(q, cidPrefix) {
  const prefix = cidPrefix || "";
  const dz = normalizeDragZone(q.dragZone);
  const sourceValues = dz.values;
  const targetLetters = ["a", "b", "c", "d", "e", "f"];

  const cid = `${q.productcode}_${q.resourceid}_a${q.qNumber}${prefix}_ans01`;
  const dynamicQname = `a${q.qNumber}`;
  const multipledrag = q.multipledrag !== undefined ? !(q.multipledrag === false || q.multipledrag === "false") : true;
  const multipledrop = q.multipledrop !== undefined ? !(q.multipledrop === false || q.multipledrop === "false") : true;
  const removeitemafterdrag = !multipledrag;

  const dropKeys = Object.keys(q.dropZone || {});
  const answerMap = parseAnswerMap(q.correctanswer ?? q.correctAnswer);

  const sourceItemsHtml = sourceValues
    .map((val, i) => `<div idx="${i + 1}">${val}</div>`)
    .join("\n");

  const targetItemsHtml = dropKeys
    .map((key, i) => `<div idx="${targetLetters[i]}">${q.dropZone[key]}</div>`)
    .join("\n");

  const textAnswers = dropKeys.map((key) => {
    const questionText = q.dropZone[key];
    const resolved = resolveSource(answerMap[key], dz);
    return `${questionText} : ${resolved.text}`;
  });

  const valuesArray = dropKeys.map((key, index) => {
    const resolved = resolveSource(answerMap[key], dz);
    return `${targetLetters[index]}:${resolved.idx}`;
  });

  let contentHtml = q.contentHtml || "";
  const htmlContent = `
        ${contentHtml}
        <div cid="${cid}"
            ctype="Drag_n_Drop"
            multipledrag="${multipledrag}"
            multipledrop="${multipledrop}"
            qname="${dynamicQname}"
            removeitemafterdrag="${removeitemafterdrag}"
            subtype="">

        <div subid="sourceItems">
        ${sourceItemsHtml}
        </div>

        <div subid="targetItems">
        ${targetItemsHtml}
        </div>
        </div>
        `;

  return {
    htmlContent: htmlContent.trim(),
    comps: [
      {
        id: cid,
        value: valuesArray.join(";"),
        type: "Drag_n_Drop",
        sourceBrand: "PIM26",
      },
    ],
    scoringGroups: [
      {
        componentGradingRules: [
          {
            componentId: cid,
            componentType: "Drag_n_Drop",
            componentSubtype: null,
            autoScore: true,
            rubricRule: null,
          },
        ],
        maxScore: 1,
      },
    ],
    textAnswers,
    commonFields: {
      passageid: q.passageid,
      resourceid: q.resourceid,
      productid: q.productid,
      linkToQuestion: q.linkToQuestion,
    },
  };
}

module.exports = {
  generate,
  generateParts,
  getUpdateData,
};