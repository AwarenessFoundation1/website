(function() {
	var video = document.getElementById('admission-video');
	var status = document.getElementById('admission-video-status');
	var previous = document.getElementById('admission-video-previous');
	var next = document.getElementById('admission-video-next');

	if (!video || !status || !previous || !next)
		return;

	var clips = [
		'assets/videos/admissions-2026-27-1.mp4',
		'assets/videos/admissions-2026-27-2.mp4',
		'assets/videos/admissions-2026-27-3.mp4',
		'assets/videos/admissions-2026-27-4.mp4'
	];
	var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
	var currentClip = 0;

	function playCurrentClip() {
		var playRequest = video.play();

		if (playRequest && typeof playRequest.catch === 'function')
			playRequest.catch(function() {
				status.textContent = 'Autoplay could not start. Press play on the video to begin.';
			});
	}

	function selectClip(index, shouldPlay) {
		currentClip = (index + clips.length) % clips.length;
		video.pause();
		video.src = clips[currentClip];
		video.muted = true;
		video.load();
		video.setAttribute('aria-label', 'Skills programme admission video ' + (currentClip + 1) + ' of ' + clips.length);
		status.textContent = 'Playing video ' + (currentClip + 1) + ' of ' + clips.length + '. Muted by default.';

		if (shouldPlay)
			playCurrentClip();
	}

	previous.addEventListener('click', function() {
		selectClip(currentClip - 1, true);
	});

	next.addEventListener('click', function() {
		selectClip(currentClip + 1, true);
	});

	video.addEventListener('ended', function() {
		if (!reducedMotion.matches)
			selectClip(currentClip + 1, true);
	});

	video.addEventListener('error', function() {
		status.textContent = 'This video could not be loaded. Use the video controls or choose another clip.';
	});

	if (reducedMotion.matches) {
		video.pause();
		video.removeAttribute('autoplay');
		status.textContent = 'Autoplay is off because reduced motion is enabled. Press play when you are ready.';
	}
	else {
		video.muted = true;
		playCurrentClip();
	}
})();
