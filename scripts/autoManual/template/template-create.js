const TEMPLATES = {
  multipleChoice: [
    {
      name: "Horizontal",
      data: {
        qNumber: "1",
        content: `\`\``,
        layout: "Horizontal",
        a: "<",
        b: ">",
        c: "=",
        d: "",
        correctanswer: "a",
        questionId: "",
        subtype: "MC",
      },
    },
  ],
  fib: [
    {
      name: "FIB Standard",
      data: {
        qNumber: "1",
        content: `\`<br><br>[FIB:1]\``,
        correctAnswer1: "2",
        type: "standard",
        questionId: "",
      },
    },
    {
      name: "FIB dấu căn",
      image: "asset/img/fib_can.png",
      data: {
        qNumber: "1",
        content: `<div style="display: flex; flex-direction: column;">\n<div style="display: flex; align-items: center;gap: 5px; padding-left: 21px;">\n<div>\n[FIB:1]\n</div>\n<div>R</div>\n\n<div>\n[FIB:2]</div>\n</div>\n</div>\n<div>\\(\\begin{array}{rll} \\require{enclose}1 \\enclose{longdiv}{2} \\end{array}\\)</div>\n</div>`,
        type: "daucan",
        correctAnswer1: "1",
        correctAnswer2: "2",
        questionId: "",
      },
    },
    {
      name: "dấu căn",
      image: "asset/img/fib_can.png",
      data: {
        qNumber: "1",
        content: `\(\begin{array}{rll} \require{enclose} 7 \enclose{longdiv}{47} \end{array}\)<br><br>[FIB:1]`,
        correctAnswer1: "1",
        questionId: "",
        
      },
    },
    {
      name: "FIB phép dọc",
      image: "asset/img/table_fib.png",
      data: {
        qNumber: "1",
        content: `<table class="verticalEquation">
                            <tbody>
                                <tr>
                                    <td></td>
                                    <td style="text-align:right;padding-right: 10px;">2</td>
                                    <td style="text-align:right;padding-right: 10px;">lb</td>
                                    <td style="text-align:right;padding-right: 10px;">10</td>
                                    <td style="text-align:right;padding-right: 10px;">oz</td>
                                </tr>
                                <tr>
                                    <td>+</td>
                                    <td style="text-align:right;padding-right: 10px;">3</td>
                                    <td style="text-align:right;padding-right: 10px;">lb</td>
                                    <td style="text-align:right;padding-right: 10px;">9</td>
                                    <td style="text-align:right;padding-right: 10px;">oz</td>
                                </tr>
                                <tr>
                                    <td colspan="100%" style="border-top: 2px solid"></td>
                                </tr>
                                <tr>
                                    <td></td>
                                    <td style="text-align:right">[FIB:1]</td>
                                    <td style="text-align:right;padding-right: 10px;">lb</td>
                                    <td style="text-align:right">[FIB:2]</td>
                                    <td style="text-align:right;padding-right: 10px;">oz</td>
                                </tr>
                            </tbody>
                        </table>`,
        correctAnswer1: "1",
        correctAnswer2: "2",
        questionId: "",
      },
    },
    {
      name: "FIB phép dọc",
      image: "asset/img/fib_phan_so_tp.png",
      data: {
        qNumber: "1",
        content: `<table class="verticalEquation">
                                <tbody>
                                    <tr>
                                        <td></td>
                                        <td style="text-align:right;padding-right: 10px;">7</td>
                                    </tr>
                                    <tr>
                                        <td>×</td>
                                        <td style="text-align:right;padding-right: 10px;">49</td>
                                    </tr>
                                    <tr>
                                        <td colspan="100%" style="border-top: 2px solid"></td>
                                    </tr>
                                    <tr>
                                        <td></td>
                                         <td style="text-align:right">
                                         [FIB:1]</td>
                                    </tr>
                                </tbody>
                            </table>`,
        correctAnswer1: "1",
        questionId: "",
      },
    },
    {
      name: "FIB phép dọc thập phân",
      image: "asset/img/fib_phan_so_tp.png",
      data: {
        qNumber: "1",
        content: `<table class="verticalEquation">
                        <tbody>
                            <tr>
                                <td></td>
                                <td style="text-align:right">13</td>
                                <td></td>
                            </tr>
                            <tr>
                                <td>&minus;</td>
                                <td style="text-align:right">5</td>
                                <td style="text-align:right;padding-right: 10px;">.43</td>
                            </tr>
                            <tr>
                                <td colspan="100%" style="border-top: 2px solid"></td>
                            </tr>
                            <tr>
                                <td colspan="3" style="text-align:right;">
                                [FIB:1]</td>
                            </tr>
                        </tbody>
                    </table>`,
        correctAnswer1: "1",
      },
    },
  ],
  fibArray: [
    {
      name: "FIB Array",
      data: {
        qNumber: "1",
        content: `\`<br><br>[FIB:1][FIB:2][FIB:3].\``,
        correctAnswer1: "2",
        correctAnswer2: "2",
        scoreRule: "{#1} IN (2,3) AND {#2} IN (2,3) {#1} != {#2}",
        questionId: "",
      },
    },
  ],
  dragDrop: [
    {
      name: "Drag Drop",
      data: {
        qNumber: "1",
        contentHtml: ``,
        dragZone: { "1": "", "2": "", "3": "" },
        dropZone: {
          a: ``,
          b: "",
          c: "",
        },
        correctanswer: "a:1;b:2;c:3",
         multipledrag: true,
         multipledrop:true
      },
    },
  ],
  dropDown: [
    {
      name: "DropDown",
      data: {
        qNumber: "1",
        content: `\`<br><br>[DROP:1]\``,
        a1: "a",
        b1: "b",
        c1: "c",
        d1: "d",
        correctanswer1: "a",
      },
    },
  ],
  fractionFib: [
    {
      name: "Horizontal-table",
      data: {
        qNumber: "1",
        type: "Fraction",
        content: `<table class="verticalEquation">\n<tbody>\n<tr>\n<td><span class="math-tex">\\\\(\\\\frac{9}{10}\\\\)</span> &minus; <span class="math-tex">\\\\(\\\\frac{8}{10}\\\\)</span> =</td>\n<td style="padding-left:8px">\n[FRACTION:1]\n</td>\n</tr>\n</tbody>\n</table>`,
        correctAnswer: "1|10",
      },
    },
    {
      name: "Horizontal",
      data: {
        qNumber: "1",
        type: "Fraction",
        content: `<br><br>[FRACTION:1]`,
        correctAnswer: "2|4",
        questionId: "",
      },
    },
    {
      name: "Fraction_tuSo",
      image: "asset/img/FIB_x_8.png",
      data: {
        qNumber: "1",
        type: "Expression",
        content: `<span class="math-tex">\\(\\frac{3}{4}\\) <span style="margin: 0 2px"> = </span></span>[FRACTION:1]`,
        correctAnswer: "2|4",
        exp: "x|x",
        questionId: "",
      },
    },
    {
      name: "Horizotal-mixed",
      data: {
        qNumber: "1",
        type: "Fraction-MixedNumber",
        content: `<div class="content-part" style="display: flex;flex-wrap: wrap; align-items: center;gap: 10px 5px; ">
                        <div>
                        <span class="math-tex">\(\frac{3}{4}\)</span> &divide; <span class="math-tex">\(\frac{3}{8}\)</span> =
                        </div>
                        <div cid="803198_g5_ib_ch07_l05_q05_ans01" ctype="FractionFIB" decimal="true" exp="x|x|x" qname="a52" type="OptionCustom"></div>
                    </div>`,
        correctAnswer: [
          '{ "comps": [ { "id": "803198_g5_ib_ch07_l05_q04_ans01", "value": "mixed:1.2;6|5;1|1|5", "type": "FractionFIB", "subtype": "OptionCustom"}]}',
        ],
        questionId: "",
      },
    },
  ],
  longAddSub: [
    {
      name: "Long Addition",
      data: {
        qNumber: "1",
        content: "Add<br><br>",
        expr: "589+151 = xxx",
        correctAnswer: "740",
        type: "LongAddition",
        questionId: "",
      },
    },
    {
      name: "Long Subtraction",
      data: {
        qNumber: "1",
        content: "Subtract<br><br>",
        expr: "589-151 = xxx",
        correctAnswer: "438",
        type: "LongSubtraction",
      },
    },
  ],
  placeValue: [
    {
      name: "Place Value Addition",
      data: {
        qNumber: "2",
        expr: "xxxx+xxxx=xxxx",
        values: [2943, 5294],
        content: "Add<br><br>",
      },
    },
    {
      name: "Place Value Subtract",
      data: {
        qNumber: "3",
        expr: "xxxx-xxxx=xxxx",
        values: [8237, 5294],
        content: "Subtract<br><br>",
      },
    },
  ],
};
