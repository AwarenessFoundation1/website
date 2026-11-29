(function() {
	var video = document.getElementById('admission-video');
	var status = document.getElementById('admission-video-status');
	var previous = document.getElementById('admission-video-previous');
	var next = document.getElementById('admission-video-next');
	var soundButton = document.getElementById('admission-video-sound');

	if (!video || !status || !previous || !next || !soundButton)
		return;

	var clips = [
		'assets/videos/optimized/admissions-2026-27-1-web.mp4',
		'assets/videos/optimized/admissions-2026-27-2-web.mp4',
		'assets/videos/optimized/admissions-2026-27-3-web.mp4',
		'assets/videos/optimized/admissions-2026-27-4-web.mp4'
	];
	var poster = video.getAttribute('data-poster');
	var reducedMotion = window.matchMedia
		? window.matchMedia('(prefers-reduced-motion: reduce)')
		: { matches: false };
	var currentClip = 0;
	var sourceLoaded = false;
	var inViewport = false;
	var autoplayBlocked = false;

	function showSoundButton(show) {
		soundButton.hidden = !show;
	}

	function loadCurrentClip() {
		if (sourceLoaded)
			return;

		if (poster)
			video.poster = poster;

		video.src = clips[currentClip];
		video.load();
		sourceLoaded = true;
	}

	function handlePlayFailure(error, userInitiated) {
		if (error && error.name === 'AbortError' && video.paused)
			return;

		autoplayBlocked = !userInitiated;
		showSoundButton(true);
		status.textContent = userInitiated
			? 'Playback could not start. Try the video controls or check your connection.'
			: 'Your browser blocked autoplay with sound. Tap “Play with sound” to start.';
		if (window.console && window.console.warn)
			console.warn('Admission video playback was blocked or failed.', error);
	}

	function playWithSound(userInitiated) {
		if (reducedMotion.matches && !userInitiated) {
			showSoundButton(true);
			status.textContent = 'Autoplay is disabled by your motion preference. Tap “Play with sound” when ready.';
			return;
		}

		loadCurrentClip();
		video.muted = false;
		video.volume = 1;

		var playRequest;
		try {
			playRequest = video.play();
		}
		catch (error) {
			handlePlayFailure(error, userInitiated);
			return;
		}

		if (playRequest && typeof playRequest.then === 'function')
			playRequest.then(function() {
				autoplayBlocked = false;
				showSoundButton(false);
				status.textContent = 'Playing video ' + (currentClip + 1) + ' of ' + clips.length + ' with sound.';
			}).catch(function(error) {
				handlePlayFailure(error, userInitiated);
			});
	}

	function selectClip(index, shouldPlay, userInitiated) {
		currentClip = (index + clips.length) % clips.length;
		video.pause();
		video.removeAttribute('src');
		video.load();
		sourceLoaded = false;
		video.setAttribute('aria-label', 'Skills programme admission video ' + (currentClip + 1) + ' of ' + clips.length);
		status.textContent = 'Video ' + (currentClip + 1) + ' of ' + clips.length + '.';

		if (shouldPlay && inViewport)
			playWithSound(userInitiated);
		else if (inViewport)
			loadCurrentClip();
	}

	previous.addEventListener('click', function() {
		selectClip(currentClip - 1, true, true);
	});

	next.addEventListener('click', function() {
		selectClip(currentClip + 1, true, true);
	});

	soundButton.addEventListener('click', function() {
		autoplayBlocked = false;
		playWithSound(true);
	});

	video.addEventListener('ended', function() {
		if (!reducedMotion.matches && inViewport)
			selectClip(currentClip + 1, true, false);
	});

	video.addEventListener('error', function() {
		status.textContent = 'This video could not be loaded. Check your connection or choose another clip.';
		showSoundButton(true);
	});

	video.addEventListener('play', function() {
		if (!video.muted) {
			showSoundButton(false);
			status.textContent = 'Playing video ' + (currentClip + 1) + ' of ' + clips.length + ' with sound.';
		}
	});

	if (reducedMotion.matches) {
		status.textContent = 'Autoplay is disabled by your motion preference. Tap “Play with sound” when ready.';
		showSoundButton(true);
	}

	if ('IntersectionObserver' in window) {
		var videoObserver = new IntersectionObserver(function(entries) {
			for (var i = 0; i < entries.length; i++) {
				inViewport = entries[i].isIntersecting;

				if (inViewport) {
					loadCurrentClip();
					if (!reducedMotion.matches && !autoplayBlocked)
						playWithSound(false);
				}
				else if (!video.paused)
					video.pause();
			}
		}, {
			rootMargin: '120px 0px',
			threshold: 0.15
		});

		videoObserver.observe(video);
	}
	else {
		showSoundButton(true);
		status.textContent = 'Tap “Play with sound” to load and play the video.';
	}
})();
