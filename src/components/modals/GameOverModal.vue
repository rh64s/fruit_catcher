<script setup lang="ts">
defineProps<{
  isOpen: { type: boolean; required: true };
  status: "win" | "lose";
}>();

function reset(event: Event) {}
</script>
