<script>
let { 
	onclick = () => {},
	 styleclasses = ['inline'],
	 width=24,
	 height=24,
	 tooltip=''
 } = $props();


</script>

<div title={tooltip}>
<svg 
	xmlns="http://www.w3.org/2000/svg"

	{onclick}
	{width}
	{height}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	class="feather feather-chevron-down {styleclasses.join(' ')}"
	><polyline points="6 9 12 15 18 9"></polyline></svg
>
</div>

