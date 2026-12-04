const TEMPLATE_LIST = [
    {
        id: 1,
        name: "FIB",
        content: `<div cid="9080_mdg_q01_ans01" ctype="InlineMath" numberonly="true" qname="a1" subtype="primary" decimal="true"></div>`,
        correctAnswer: `{"comps":[{"id":"803190_c5_post_q01_ans01","value":"10","type":"InlineMath","subtype":"not-accepted-exp"}]}`
    },
    {
        id: 2,
        name: "FIB Arrray",
        content: `<div ctype="Fib_Array" gid="9081_7_ch11_l08_q03_ans02" index="1" itype="InlineMath" numberonly="true" qname="a1" subtype="primary" decimal="true"></div>`,
        correctAnswer: `{ "comps": [ { "id": "803191_008265135_q07_ans01", "value": "[\${1:40};\${2:15};\${3:25}]", "type": "Fib_Array", "subtype": "InlineMath(not-accepted-exp);InlineMath(not-accepted-exp);InlineMath(not-accepted-exp)" } ] }`
    },
    {
        id: 3,
        name: "FIB long & subtraction",
        content: `<div cid="9083_1_ib_ch02_l05_q01_ans01" ctype="LongAddition" expr="328+157=xxx" layout="Vertical" qname="a1"></div>`,
        correctAnswer: `{"comps":[{"id":"9082_4_ib_ch04_l09_q04_ans01","value":"77{GROUP}1","type":"PlaceValueAddition","subtype":"group"}]}`
    },
    {
        id: 4,
        name: "MultipleChoice",
        content: `<div cid="9081_wcag_boy_gr_q1_ans01" ctype="MultipleChoice" layout="Horizontal" qname="a1" rendertype="hidden-label" subtype="MC">
        <div itemid="a" itemlabel=""></div>

        <div itemid="b" itemlabel=""></div>

        <div itemid="c" itemlabel=""></div>
    </div>`,
        correctAnswer: `{"comps":[{"id":"803191_cr_1_7_q01_ans01","value":"c","type":"MultipleChoice"}]}`
    },
    {
        id: 5,
        name: "Drag and Drop",
        content: `<div cid="803192_a21_ans11" clayout="xx" ctype="Drag_n_Drop" multipledrag="true" multipledrop="true" qname="a1" removeitemafterdrag="false" subtype="">
<div subid="sourceItems">
<div idx="1"><img alt="red crayon" src="/cms/repository/cms/images2020/review_pim26_drag_n_drop_9081-7_cpt_ch05_q07_TA01.svg" style="width: 117px; height: 22px;" /></div>
</div>

<div subid="targetItems">
<div idx="a"></div>
</div>
</div>`,
        correctAnswer: `{"comps":[{"id":"803192_a21_ans11","value":"1:b;2:a;3:d","type":"Drag_n_Drop","scoreRule":null,"subtype":null,"sourceBrand":"PIM26"}]}`
    },
    {
        id: 6,
        name: "Widget table",
        content: `<table border="1" cellpadding="20" cellspacing="0" class="default_style table-purple no-header-row with_caption text-center fib_table col-5">
	<caption colspan="100%">Title</caption>
	<tbody>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; ">Sub Head</td>
			<td class="sub-header-row" style="vertical-align: middle; ">Sub Head</td>
			<td class="sub-header-row" style="vertical-align: middle; ">Sub Head</td>
			<td class="sub-header-row" style="vertical-align: middle; ">Sub Head</td>
			<td class="sub-header-row" style="vertical-align: middle; ">Sub Head</td>
		</tr>
		<tr>
			<td style="vertical-align: middle"></td>
			<td style="vertical-align: middle;"></td>
			<td style="vertical-align: middle;"></td>
			<td style="vertical-align: middle;"></td>
			<td style="vertical-align: middle;"></td>
		</tr>
		<tr>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>

		</tr>
		<tr>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
		</tr>
		<tr>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
			<td style="vertical-align: middle; "></td>
		</tr>
	</tbody>
</table>`,
        correctAnswer: ``
    },
    {
        id: 7,
        name: "Widget table Vertical",
        content: `<table border="1" cellpadding="20" cellspacing="0" class="default_style table-purple no-header-row with_caption text-center fib_table col-5">
	<caption colspan="100%">Title</caption>
	<tbody>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; min-width:70px;">Sub Head</td>
			<td style="vertical-align: middle; min-width:70px;"></td>
		</tr>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; min-width:70px;">Sub Head</td>
			<td style="vertical-align: middle"></td>
		</tr>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; min-width:70px;">Sub Head</td>
			<td style="vertical-align: middle; "></td>
		</tr>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; min-width:70px;">Sub Head</td>
			<td style="vertical-align: middle"></td>
		</tr>
		<tr>
			<td class="sub-header-row" style="vertical-align: middle; min-width:70px;">Sub Head</td>
			<td style="vertical-align: middle; "></td>

		</tr>
	</tbody>
</table>`,
        correctAnswer: ``
    },
	{
		        id: 8,
        name: "Widget table Horizontal 1",
		content: `<table border="1" cellpadding="20" cellspacing="0" class="default_style table-green text-center no-header-row fib_table col-3">
	<tbody>
		<tr>
			<th class="sub-header-row" style="vertical-align: middle;"><strong>hundreds</strong></th>
			<th class="sub-header-row" style="vertical-align: middle; border-left: 1px solid #fff !important"><strong>tens</strong></th>
			<th class="sub-header-row" style="vertical-align: middle; border-left: 1px solid #fff !important"><strong>ones</strong></th>
		</tr>
		<tr>
			<td style="vertical-align: middle;"><img src="/cms/repository/content/PIMG35/img/boy_gr_1.png" style="width: 151px; height: 150px;" /></td>
			<td style="vertical-align: middle;"><img src="/cms/repository/content/PIMG35/img/boy_gr_2.png" style="height: 151px; width: 18px;" /></td>
			<td style="vertical-align: middle;"><img src="/cms/repository/content/PIMG35/img/boy_gr_3.png" style="width: 51px; height: 151px;" /></td>
		</tr>
	</tbody>
</table>`,
"img" : "asset/img/table_wigdet_1.png"
	},
	{
		        id: 9,
        name: "Drop Down",
		content: `<div aria-label="Choose number of leaves for group 1." cid="9080_mdg_q13_ans01" ctype="Drop_Down" qname="a14">
					<div subid="options">
					<div idx="a">6</div>

					<div idx="b">7</div>

					<div idx="c">8</div>
					</div>
					</div>`,
    correctAnswer: `{"comps":[{"id":"9080_mdg_q13_ans01","value":"c","type":"Drop_Down"}]}`
	}
];
