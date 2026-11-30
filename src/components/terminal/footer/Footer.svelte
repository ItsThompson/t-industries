<script lang="ts">
    import { MetadataBar } from '../industrial';
    import { now } from '$lib/terminal/clock';
</script>

<footer>
    <MetadataBar position="bottom">
        <span>{$now}</span>
        <span>t-industries (ti) no rights reserved.</span>
    </MetadataBar>
</footer>
