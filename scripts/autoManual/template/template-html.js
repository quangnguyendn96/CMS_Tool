const templates = {
    "fraction": {
        "img": "https://img.icons8.com/ios/100/fraction.png", // Thay bằng URL ảnh fraction của bạn
        "code": `<span class="math-tex">\\\\(\\\\frac{9}{10}\\\\)</span>`
    },
    "longdiv": {
        "img": "asset/img/fib_can.png",
        "code": `<div>\\(\\begin{array}{rll} \\require{enclose} 7 \\enclose{longdiv}{47} \\end{array}\\)</div>`
    },
    
    "part_label": {
        "img": "https://img.icons8.com/ios/100/label.png",
        "code": `<span class="part_label">Part A</span><br><br>`
    },
    "phan_so": {
        "img": "asset/img/Screenshot_3.png",
        "code": `<table class="verticalEquation">
                    <tbody>
                        <tr>
                            <td></td>
                            <td style="text-align:right">443</td>
                        </tr>
                        <tr>
                            <td>+</td>
                            <td style="text-align:right">261</td>
                        </tr>
                        <tr>
                            <td colspan="100%" style="border-top: 2px solid"></td>
                        </tr>
                    </tbody>
                </table>`
    },
    "dau_hoi_gach": {
        "code": `<span class="math-tex">\\\\(\\\\underline{\\\\; ? \\\\;}\\\\)</span>`
    },
    "small-caps_a.m.": {
        "code": `<span style="font-variant: small-caps;">a.m.</span>`
    },
    "Phan_so_correcthtml": {
        "image": "asset/img/Phan_so_correcthtml.png",
        "code": `<table class="verticalEquation">
	<tbody>
		<tr>
			<td style="line-height:15px"></td>
			<td style="line-height:15px;text-align:right">893</td>
		</tr>
		<tr>
			<td style="line-height:15px">&times;</td>
			<td style="line-height:15px;text-align:right">107</td>
		</tr>
		<tr>
			<td colspan="100%" style="border-top: 2px solid"></td>
		</tr>
	</tbody>
</table>

<table class="verticalEquation" style="margin-top:8px">
	<tbody>
		<tr>
			<td style="line-height:15px"></td>
			<td style="line-height:15px;text-align:right">208</td>
		</tr>
		<tr>
			<td style="line-height:15px">&times;</td>
			<td style="line-height:15px;text-align:right">906</td>
		</tr>
		<tr>
			<td colspan="100%" style="border-top: 2px solid"></td>
		</tr>
	</tbody>
</table>

<table class="verticalEquation" style="margin-top:8px">
	<tbody>
		<tr>
			<td style="line-height:15px"></td>
			<td style="line-height:15px;text-align:right">535</td>
		</tr>
		<tr>
			<td style="line-height:15px">&times;</td>
			<td style="line-height:15px;text-align:right">720</td>
		</tr>
		<tr>
			<td colspan="100%" style="border-top: 2px solid"></td>
		</tr>
	</tbody>
</table>
`
    },
    "dau_can": {
        "img": "asset/img/daucan2.png",
        "code": `<span class="part_label">Part A</span><br><br>`
    },
    "table_wigdet_1": {
        "img": "asset/img/table_wigdet_1.png",
        "code": `<div>Widget table</div>`
    },
};