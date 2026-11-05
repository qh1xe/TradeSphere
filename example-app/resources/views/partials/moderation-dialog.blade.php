<dialog id="moderation-dialog" aria-labelledby="moderation-title" aria-describedby="moderation-effect">
<form>
<h2 id="moderation-title">Moderate community</h2><p id="moderation-target"></p><p id="moderation-effect"></p>
<label for="moderation-reason">Reason</label><textarea id="moderation-reason" rows="3" required maxlength="1000" placeholder="Explain why this action is needed"></textarea>
<label for="moderation-duration">Duration<select id="moderation-duration"><option value="1">1 day</option><option value="7">7 days</option><option value="30">30 days</option><option value="forever">Until restored</option></select></label>
<p role="alert"></p><div class="owner-dialog-actions"><button type="button" data-moderation-cancel>Cancel</button><button type="submit">Confirm action</button></div>
</form></dialog>
