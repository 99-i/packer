<script lang="ts">
	import type { TexturePack, TexturePackBlockData } from '../../types';

	const {
		tp,
		blockName,
		blockData
	}: { tp: TexturePack; blockName: string; blockData: TexturePackBlockData } = $props();

	console.log(tp);
</script>

<div class="bg-red-100">
	<div class="flex flex-col">
		<div class="bg-slate-100">
			<p class="text-2xl font-semibold">Block Editor: {blockData.prettyName}</p>
		</div>
		<div class="flex flex-row">
			<div class="flex flex-col space-y-2 bg-blue-100">
				<button
					class="bg-gray-300 p-1 text-black text-white shadow-md transition-all duration-500 hover:bg-gray-400"
				>
					<svg
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path d="M6.5 3H3V6.5H4V4H6.5V3Z" fill="currentColor" />
						<path d="M8.5 4V3H11V4H8.5Z" fill="currentColor" />
						<path d="M13 4H15.5V3H13V4Z" fill="currentColor" />
						<path d="M17.5 3V4H20V6.5H21V3H17.5Z" fill="currentColor" />
						<path d="M21 8.5H20V11H21V8.5Z" fill="currentColor" />
						<path d="M21 13H20V15.5H21V13Z" fill="currentColor" />
						<path d="M21 17.5H20V20H17.5V21H21V17.5Z" fill="currentColor" />
						<path d="M15.5 21V20H13V21H15.5Z" fill="currentColor" />
						<path d="M11 21V20H8.5V21H11Z" fill="currentColor" />
						<path d="M6.5 21V20H4V17.5H3V21H6.5Z" fill="currentColor" />
						<path d="M3 15.5H4V13H3V15.5Z" fill="currentColor" />
						<path d="M3 11H4V8.5H3V11Z" fill="currentColor" />
						<path d="M11 9.5H7V7.5H17V9.5H13V16.5H11V9.5Z" fill="currentColor" />
					</svg>
				</button>
				<button class="btn-white p-1">
					<svg
						width="24"
						height="24"
						viewBox="0 0 24 24"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							fill-rule="evenodd"
							clip-rule="evenodd"
							d="M21.2635 2.29289C20.873 1.90237 20.2398 1.90237 19.8493 2.29289L18.9769 3.16525C17.8618 2.63254 16.4857 2.82801 15.5621 3.75165L4.95549 14.3582L10.6123 20.0151L21.2189 9.4085C22.1426 8.48486 22.338 7.1088 21.8053 5.99367L22.6777 5.12132C23.0682 4.7308 23.0682 4.09763 22.6777 3.70711L21.2635 2.29289ZM16.9955 10.8035L10.6123 17.1867L7.78392 14.3582L14.1671 7.9751L16.9955 10.8035ZM18.8138 8.98525L19.8047 7.99429C20.1953 7.60376 20.1953 6.9706 19.8047 6.58007L18.3905 5.16586C18 4.77534 17.3668 4.77534 16.9763 5.16586L15.9853 6.15683L18.8138 8.98525Z"
							fill="currentColor"
						/>
						<path d="M2 22.9502L4.12171 15.1717L9.77817 20.8289L2 22.9502Z" fill="currentColor" />
					</svg>
				</button>
			</div>
		</div>
	</div>
</div>
