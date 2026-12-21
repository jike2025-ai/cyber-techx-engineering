/* Cyber_Techx AI Tech Assistant.
 * Phase 2: a real AI (Claude) answers any IT question through the server endpoint /api/assistant,
 * which holds the API key privately and is grounded on the expert guides below. If the AI is not
 * switched on, is busy, or the network fails, the page falls back to these built-in guides, which
 * work entirely in the browser (keyword matching, nothing sent anywhere).
 * Never collect passwords, PINs, OTPs, bank details or remote access codes here. */
(() => {
  'use strict';

  const KB = [
    { id: 'slow-internet', title: 'Slow internet', cat: 'Internet & Wi-Fi',
      keywords: ['slow internet', 'internet is slow', 'wifi is slow', 'wi-fi is slow', 'slow wifi', 'network is slow', 'browsing slow', 'downloads slow', 'buffering', 'internet dey slow', 'connection slow', 'speed slow'],
      causes: ['Too many devices or downloads sharing one connection', 'Weak Wi-Fi signal or a router in a poor position', 'ISP congestion, data cap reached, or a failing router/modem', 'Background updates or cloud backups using your bandwidth'],
      steps: ['Run a speed test close to the router, then again where you normally sit. If it is fast near the router and slow elsewhere, it is a Wi-Fi coverage problem, not the ISP.', 'Pause big downloads, game updates and cloud backups, then test again.', 'Restart the modem/router properly: switch it off at the wall, wait 30 seconds, switch on, and give it 3–5 minutes to fully reconnect.', 'Move the router to a central, raised, open spot — not on the floor, inside a cabinet, or behind a TV.', 'Check your data balance and plan speed with your ISP; a finished or throttled plan feels exactly like a fault.', 'If only one device is slow, restart that device and forget/rejoin the Wi-Fi network on it.', 'If every device is still slow at all hours, note the speed-test results and report them to your ISP — or book us to check the line and router settings.'],
      difficulty: 'Easy', time: '10–20 minutes',
      warning: 'Do not press the router reset (pinhole) button unless you know your ISP login details — a factory reset can cut your internet completely.',
      escalate: 'Still slow after these steps? We can check your router, Wi-Fi channels and line remotely.' },
    { id: 'no-internet', title: 'No internet at all', cat: 'Internet & Wi-Fi',
      keywords: ['no internet', 'internet not working', 'internet no dey work', 'no connection', 'wifi connected but no internet', 'connected no internet', 'network down', 'internet stopped', 'no browsing'],
      causes: ['ISP outage or expired data/subscription', 'Router/modem hung, unplugged, or damaged by power surge', 'Loose or damaged cable (fibre, LAN or power)', 'Wrong router settings after a reset or power cut'],
      steps: ['Check power first: is the router/modem on, and are its lights normal? In Nigeria, confirm the socket, inverter or generator supply is actually live.', 'Check whether the problem is Wi-Fi only: if a cable-connected device or another phone also has no internet, the fault is the router or ISP, not your device.', 'Restart the modem/router: off at the wall for 30 seconds, on again, wait 3–5 minutes. Watch the internet/LOS/PON light — red or blinking red usually means a line fault for the ISP.', 'Reseat cables gently: power, fibre/LAN into the WAN port. Do not bend fibre cable sharply.', 'Check your data balance/subscription status with the ISP app or USSD.', 'If the line light stays red, report a fault to your ISP and keep the ticket number.', 'If lights look normal but nothing connects, book a remote session — router settings may need correcting.'],
      difficulty: 'Easy', time: '10–15 minutes',
      warning: 'Never open fibre termination boxes or splice cables yourself. Report line faults to your ISP.',
      escalate: 'Lights normal but still offline? We can diagnose router settings remotely.' },
    { id: 'wifi-dead-zones', title: 'Wi-Fi dead zones / weak signal', cat: 'Internet & Wi-Fi',
      keywords: ['dead zone', 'weak signal', 'wifi not reaching', 'signal weak in room', 'wifi coverage', 'no signal upstairs', 'wifi drops in bedroom', 'range problem'],
      causes: ['Router placed at one end of the building', 'Thick walls, metal doors and floors blocking the signal', 'One router trying to cover too large an area', 'Interference from neighbouring networks'],
      steps: ['Move the router to the centre of the home/office, raised and in the open. This single step fixes many dead zones.', 'Keep it away from microwaves, cordless phones, metal cabinets and thick concrete corners.', 'Stand in the weak room and check signal bars; note where it drops — that map tells us where help is needed.', 'If your router has movable antennas, point some vertical and some horizontal for multi-floor coverage.', 'For big homes, offices and estates, one router is rarely enough: a mesh system or wired access points give even coverage with one network name.', 'Avoid cheap repeaters as a first choice — they often halve speed and create new problems.', 'Ask us to plan coverage properly before buying equipment; placement matters more than brand.'],
      difficulty: 'Easy', time: '15–30 minutes',
      warning: 'Do not run long outdoor cables without proper outdoor-rated cable and surge protection.',
      escalate: 'We can design and configure mesh/access-point coverage for your building.' },
    { id: 'router-lights', title: 'Router/modem lights and restarting', cat: 'Internet & Wi-Fi',
      keywords: ['router lights', 'modem lights', 'red light router', 'los light', 'pon light', 'restart router', 'router blinking', 'what does red light mean'],
      causes: ['Red LOS/PON light: fibre line fault or no signal from ISP', 'Internet light off/red: connected to line but no internet session', 'Wi-Fi light off: wireless radio disabled or faulty', 'All lights off: no power or dead adapter'],
      steps: ['Note exactly which lights are on, off, blinking or red before touching anything — this is the diagnosis.', 'Power light off: check socket, adapter and switch; try another socket. A dead adapter is common after power surges.', 'Red LOS: check the fibre cable is fully clicked in and not sharply bent, then report to your ISP — this is usually their line.', 'Internet light red/off but PON green: restart once (off 30 seconds, on, wait 5 minutes). If it stays red, ISP account/settings need checking.', 'Wi-Fi light off: look for a Wi-Fi/WPS button on the router and press it once, or check wireless settings in the router page.', 'Restarting is safe; factory reset (pinhole) is not — it erases ISP settings.', 'Take a photo of the lights and send it to us on WhatsApp if you are unsure.'],
      difficulty: 'Easy', time: '5–10 minutes',
      warning: 'Do not factory-reset ISP routers unless you have the configuration details to set them up again.',
      escalate: 'Send us a photo of the lights — we can often tell the fault immediately.' },
    { id: 'mikrotik-no-internet', title: 'MikroTik connected but no internet', cat: 'MikroTik & Networks',
      keywords: ['mikrotik no internet', 'mikrotik not browsing', 'mikrotik connected no internet', 'routerboard no internet', 'mikrotik wan problem', 'clients no internet mikrotik'],
      causes: ['WAN link down or ISP gateway unreachable', 'Missing/incorrect NAT (masquerade) rule', 'Wrong default route or DNS settings', 'Expired ISP subscription or changed PPPoE details'],
      steps: ['In WinBox, check Interfaces: is the WAN interface running with link? No link means cable/ISP device problem first.', 'Check IP > DHCP Client (or PPPoE client): is it bound/connected with an IP address? If it keeps searching, the ISP side is not answering.', 'Ping the gateway, then ping 8.8.8.8 from Tools > Ping. Gateway fails = local link; 8.8.8.8 works but websites fail = DNS problem.', 'Check IP > Firewall > NAT: there should be a masquerade rule on the WAN interface. Without it, clients connect but cannot browse.', 'Check IP > Routes: there must be a default route (0.0.0.0/0) via the WAN gateway, active and not disabled.', 'Check IP > DNS: set valid servers (for example your ISP or 8.8.8.8) and allow remote requests if clients use the router for DNS.', 'Confirm the ISP subscription is active, then reboot the ISP modem first and the MikroTik second.'],
      difficulty: 'Medium', time: '20–40 minutes',
      warning: 'Export a backup (Files > Backup) before changing MikroTik configuration, and never share your WinBox password with anyone.',
      escalate: 'MikroTik faults are our specialty — book a MikroTik session and we will configure it with you watching.' },
    { id: 'mikrotik-hotspot', title: 'MikroTik hotspot login problems', cat: 'MikroTik & Networks',
      keywords: ['hotspot login', 'mikrotik hotspot not working', 'hotspot page not opening', 'voucher not working', 'hotspot users cannot login', 'captive portal problem'],
      causes: ['Hotspot server/profile misconfiguration', 'DNS or walled-garden issues stopping the login page', 'Expired/exhausted vouchers or user limits reached', 'DHCP pool exhausted on the hotspot interface'],
      steps: ['Test with a fresh device: connect to the hotspot SSID and open a plain http site (not https) to trigger the login page.', 'In WinBox, check IP > Hotspot: the server must be enabled on the correct interface with the right profile and address pool.', 'Check the user/voucher: not expired, not already used up, and the simultaneous-use limit is not blocking the login.', 'Check IP > DHCP Server > Leases: if the pool is full of old leases, increase the pool or shorten lease time.', 'Confirm DNS works for unauthenticated users — the login page will not load if DNS is broken.', 'Check that the hotspot interface still has its IP address and that no firewall rule is blocking port 80/443 to the router.', 'Restart the hotspot service only (disable/enable the server) rather than rebooting everything during business hours.'],
      difficulty: 'Medium', time: '20–40 minutes',
      warning: 'Back up the MikroTik configuration before hotspot changes; a wrong edit can lock out all paying users.',
      escalate: 'Running a café, hotel or estate hotspot? We set up and fix MikroTik hotspots remotely.' },
    { id: 'slow-pc', title: 'Slow PC / laptop', cat: 'Computers',
      keywords: ['slow pc', 'slow laptop', 'computer slow', 'laptop is slow', 'pc hanging', 'system slow', 'computer lagging', 'laptop dey hang'],
      causes: ['Too many startup programs and background apps', 'Nearly full hard drive or an old mechanical HDD', 'Malware or unwanted software', 'Overheating, low RAM, or pending Windows updates'],
      steps: ['Restart the computer fully (not sleep) and see if it improves — this clears stuck processes.', 'Check free space: keep at least 15–20% of the drive free. Empty Recycle Bin and Downloads of files you no longer need.', 'Open Task Manager (Ctrl+Shift+Esc): see what is using CPU, memory and disk at 100%. Note the program name.', 'Disable heavy startup apps: Task Manager > Startup apps > disable what you do not need at boot.', 'Run a full antivirus scan with Windows Security (or your installed antivirus).', 'Install pending Windows updates and restart again; half-finished updates slow everything.', 'If it is still slow, an SSD upgrade and RAM check usually transform older laptops — ask us before buying parts.'],
      difficulty: 'Easy', time: '20–45 minutes',
      warning: 'Back up important files before deleting anything or running cleanup tools. Avoid “PC booster” downloads — many are scams.',
      escalate: 'We can tune up your PC remotely in a Standard session and tell you if hardware is the real limit.' },
    { id: 'pc-wont-boot', title: 'PC / laptop won’t turn on or boot', cat: 'Computers',
      keywords: ['wont turn on', "won't turn on", 'not booting', 'pc not starting', 'laptop not coming on', 'black screen startup', 'no display pc', 'computer dead'],
      causes: ['No power: flat battery, faulty charger, bad socket or surge damage', 'Loose RAM or storage after a knock/move', 'Failed drive or corrupted Windows boot files', 'Stuck in sleep/hibernate or display on wrong output'],
      steps: ['Confirm power: try another socket, check the charger light, and for laptops remove/reconnect the charger and hold the power button 15 seconds, then try again.', 'Listen and look: fans, lights, beeps, keyboard backlight? Signs of life with a black screen point to display/RAM; total silence points to power.', 'Disconnect USB drives, printers and external monitors, then start again — a faulty peripheral can block boot.', 'If Windows starts but fails to load, let Automatic Repair run; do not keep forcing power-off repeatedly.', 'Try Safe Mode from the recovery screen if offered, and note any error code shown.', 'Do not open a laptop under warranty or if you are not confident — and never work inside a desktop PSU.', 'Note exactly what happens (lights, sounds, messages) and send it to us; it speeds up diagnosis a lot.'],
      difficulty: 'Medium', time: '15–30 minutes',
      warning: 'Electrical safety: unplug from mains before opening any desktop case. If you smell burning or see swelling battery, stop and get help.',
      escalate: 'If it powers on but Windows will not load, we can often recover it remotely; dead hardware needs hands-on repair.' },
    { id: 'blue-screen', title: 'Blue screen (BSOD) errors', cat: 'Computers',
      keywords: ['blue screen', 'bsod', 'blue screen of death', 'pc crashes blue', 'stop code', 'windows crash screen'],
      causes: ['Faulty or outdated drivers', 'Failing RAM or storage drive', 'Overheating or unstable overclock', 'Corrupted system files after bad updates/power cuts'],
      steps: ['Photograph the blue screen, especially the stop code (for example MEMORY_MANAGEMENT or IRQL_NOT_LESS_OR_EQUAL).', 'Note what changed recently: new driver, new software, new hardware, or a power cut during updates.', 'Restart and install pending Windows updates; then update graphics/chipset drivers from the manufacturer, not random driver sites.', 'Run Windows Memory Diagnostic (search it in Start) to test RAM, and check drive health with the manufacturer tool or chkdsk guidance.', 'If crashes started after installing something, uninstall it or use System Restore to the point before it.', 'Check temperatures and clean dust from vents; overheating causes random crashes.', 'If blue screens continue daily, back up your files now — failing hardware is likely.'],
      difficulty: 'Medium', time: '30–60 minutes',
      warning: 'Back up important files first. Repeated blue screens can mean a dying drive.',
      escalate: 'Send us the stop code photo — we can analyse crash dumps remotely.' },
    { id: 'virus-popups', title: 'Virus, pop-ups and browser hijacks', cat: 'Security',
      keywords: ['virus', 'popups', 'pop-ups', 'browser hijack', 'malware', 'ads everywhere', 'redirecting browser', 'antivirus warning popup', 'infected'],
      causes: ['Malicious browser extension or notification permission', 'Bundled adware from free downloads', 'Fake antivirus/“your PC is infected” scare pages', 'Real malware infection'],
      steps: ['Do not call any phone number shown in a pop-up and do not pay anything — those are scams.', 'Close the browser tab/window. If it will not close, end the browser in Task Manager (Ctrl+Shift+Esc).', 'In browser settings, remove extensions you do not recognise and revoke notification permission for strange sites.', 'Run a full scan: Windows Security > Virus & threat protection > Scan options > Full scan; then an offline scan if offered.', 'Uninstall recently added programs you did not intentionally install.', 'Change important passwords from a clean device if you entered them on a suspicious page, and turn on two-factor authentication.', 'Keep Windows, browser and antivirus updated afterwards.'],
      difficulty: 'Easy', time: '30–60 minutes',
      warning: 'Never share OTPs, PINs or bank details with anyone claiming to remove a virus. Cyber_Techx will never ask for them.',
      escalate: 'We do remote virus/malware cleanup and security checks in a Standard session.' },
    { id: 'printer-offline', title: 'Printer offline / not printing', cat: 'Computers',
      keywords: ['printer offline', 'printer not printing', 'printer problem', 'cant print', "can't print", 'print queue stuck', 'printer not connecting'],
      causes: ['Printer asleep, off, or on a different Wi-Fi network', 'Stuck print queue or spooler service', 'Wrong default printer or outdated driver', 'Paper jam, empty ink/toner, or open cover'],
      steps: ['Check the printer itself: power on, paper loaded, no jam/error lights, ink/toner present.', 'Print a test page from the printer’s own menu if it has one — if that fails, it is hardware, not the computer.', 'For Wi-Fi printers, confirm printer and computer are on the same network name (not guest Wi-Fi).', 'On the PC: Settings > Bluetooth & devices > Printers — check it is not set to “Use printer offline”, and clear stuck jobs in the queue.', 'Restart the printer and the computer, in that order.', 'Remove and re-add the printer, letting Windows install a fresh driver; avoid driver download sites.', 'For shared office printers, confirm the host PC/server is on and sharing is enabled.'],
      difficulty: 'Easy', time: '15–30 minutes',
      warning: 'Do not force jammed paper out backwards; follow the printer manual to avoid tearing parts.',
      escalate: 'Office printer and sharing setup can be fixed in a remote Quick Fix session.' },
    { id: 'email-problems', title: 'Email not sending or receiving', cat: 'Computers',
      keywords: ['email not sending', 'email not receiving', 'outlook problem', 'mail stuck outbox', 'cant send email', 'email error', 'gmail not working'],
      causes: ['Wrong password after a password change', 'Full mailbox or oversized attachment', 'Incorrect server settings (IMAP/SMTP ports)', 'Spam filtering or account security block'],
      steps: ['Test webmail in a browser first: if webmail works, the account is fine and the app settings are the problem.', 'Check the Outbox — one huge stuck attachment blocks everything behind it. Delete or move it.', 'Confirm you can sign in with the current password; update it in the mail app if it changed.', 'Check mailbox storage quota; a full mailbox silently stops receiving.', 'Compare server settings with your provider’s official page (server names, ports, SSL) — do not guess.', 'Look in Spam/Junk for missing mail and mark real senders as not spam.', 'If the account shows security alerts, complete the provider’s verification and enable two-factor authentication.'],
      difficulty: 'Easy', time: '15–30 minutes',
      warning: 'Never share your email password or OTP with anyone, including anyone claiming to be support.',
      escalate: 'We configure business email and Outlook remotely, including domain mail setup.' },
    { id: 'cctv-offline', title: 'CCTV camera offline', cat: 'CCTV & Security',
      keywords: ['cctv offline', 'camera offline', 'cctv not showing', 'camera not working', 'no video cctv', 'camera blank', 'dvr camera missing'],
      causes: ['Power loss to camera or PoE switch (common after outages/surges)', 'Damaged cable, connector or water ingress', 'Camera IP conflict or changed network settings', 'Failed camera, port, or recorder channel'],
      steps: ['Check if it is one camera or all cameras: all offline points to recorder/power/network; one offline points to that camera/cable/port.', 'Check power: PoE switch lights, camera adapter, and whether the area had a surge or outage.', 'Swap test safely: move the camera cable to a known-working recorder/switch port. If the fault follows the camera, it is camera/cable; if it stays on the port, it is the port/recorder.', 'Inspect visible cable and connectors for cuts, corrosion or water — outdoor joints fail often in rainy season.', 'For IP cameras, confirm the camera still has an address on the network and no other device took its IP.', 'Restart the recorder once from its menu (not by pulling power repeatedly).', 'Note which camera, when it failed, and any storm/outage before it — then talk to us.'],
      difficulty: 'Medium', time: '20–40 minutes',
      warning: 'Do not climb to high cameras without safe access. Keep water away from live connectors and power supplies.',
      escalate: 'We diagnose CCTV faults and can check recorder/network settings remotely before a site visit.' },
    { id: 'cctv-phone-viewing', title: 'CCTV phone viewing not working', cat: 'CCTV & Security',
      keywords: ['cctv phone viewing', 'view cctv on phone', 'camera app not connecting', 'remote viewing cctv', 'hikconnect problem', 'dvr app offline', 'nvr app not working'],
      causes: ['Recorder lost internet connection', 'App logged out, wrong device added, or changed password', 'Router/ISP changed, breaking port forwarding or P2P', 'Recorder time/date wrong, causing connection failures'],
      steps: ['Confirm cameras show on the local monitor first — phone viewing cannot work if the recorder itself is down.', 'Check the recorder is online: network cable in, link light on, and in network settings it has an IP address and gateway.', 'Open the app and confirm you are signed into the correct account and the device shows online/offline status.', 'Restart the router, wait for internet, then restart the recorder from its menu.', 'Check recorder date/time is correct and set to the right time zone.', 'If you changed ISP/router recently, P2P may need re-enabling or network settings updating on the recorder.', 'Never share your recorder password or verification code with strangers.'],
      difficulty: 'Medium', time: '15–30 minutes',
      warning: 'Use strong, unique passwords for CCTV apps and enable two-factor authentication where available.',
      escalate: 'CCTV remote viewing setup is a popular Quick Fix — we configure it with you on the call.' },
    { id: 'dvr-not-recording', title: 'DVR/NVR storage full or not recording', cat: 'CCTV & Security',
      keywords: ['dvr not recording', 'nvr storage full', 'hard drive full cctv', 'no playback cctv', 'recording stopped', 'hdd error dvr'],
      causes: ['Hard drive full with overwrite disabled', 'Failed or failing surveillance HDD', 'Recording schedule/motion settings changed', 'Drive not initialised after replacement or power damage'],
      steps: ['In the recorder menu, check HDD status: capacity, free space, and any error/abnormal warning.', 'Confirm overwrite/recycle recording is enabled so old footage is replaced automatically.', 'Check the recording schedule for each camera — a changed schedule can stop recording silently.', 'Listen for clicking from the recorder and note frequent restarts; both suggest a dying drive.', 'Export any footage you must keep before formatting or replacing a drive.', 'Use surveillance-grade drives for replacements; desktop drives fail early under 24/7 recording.', 'After any drive change, initialise/format it in the recorder and confirm recording indicators return.'],
      difficulty: 'Medium', time: '20–40 minutes',
      warning: 'Formatting erases all footage. Export evidence first and get permission where footage involves other people.',
      escalate: 'We can check recorder settings remotely and advise the right drive size for your retention needs.' },
    { id: 'smart-lock', title: 'Smart lock not responding / battery', cat: 'Smart Home',
      keywords: ['smart lock not working', 'lock battery', 'fingerprint lock problem', 'door lock beeping', 'smart lock offline', 'keypad lock not responding'],
      causes: ['Flat or weak batteries', 'Fingerprint sensor dirty or wet', 'Wi-Fi/Zigbee gateway offline', 'Door misalignment making the bolt jam'],
      steps: ['Try the mechanical key or emergency power method from the manual first — do not force the handle.', 'Replace all batteries together with fresh alkaline cells of the type specified; mixed old/new batteries cause faults.', 'Clean the fingerprint sensor with a dry soft cloth and try a registered finger slowly, centred on the sensor.', 'Check the app/gateway: if the lock works locally but not in the app, restart the gateway/router.', 'Check door alignment: if you must push/pull the door for the bolt to move, the strike plate needs adjustment.', 'Re-register fingerprints/PINs only through the official app, and delete old user codes you no longer need.', 'If the lock beeps low-battery warnings, do not ignore them — change batteries the same day.'],
      difficulty: 'Easy', time: '10–20 minutes',
      warning: 'Never share lock PINs or app passwords. Keep the mechanical backup key somewhere safe outside the locked area.',
      escalate: 'We install and configure smart locks, gateways and user access properly.' },
    { id: 'gaming-pc-fps', title: 'Gaming PC overheating / low FPS', cat: 'Gaming',
      keywords: ['low fps', 'gaming pc overheating', 'fps drop', 'game lagging pc', 'gpu hot', 'pc overheating gaming', 'stuttering games'],
      causes: ['Dust-blocked fans/filters and poor airflow', 'Background apps and overlays eating resources', 'Outdated GPU drivers or wrong in-game settings', 'Thermal paste dried out or a failing fan'],
      steps: ['Check temperatures while gaming with a trusted monitor tool; sustained CPU/GPU near their limits means cooling needs attention.', 'Clean dust filters and fans with the PC off and unplugged; hold fan blades still while using compressed air.', 'Update GPU drivers from NVIDIA/AMD/Intel directly, and restart.', 'Close browsers, downloads and overlays you do not need while gaming.', 'Lower the heaviest settings first (shadows, ray tracing, resolution scale) and cap FPS to your monitor refresh rate.', 'Confirm the monitor cable is plugged into the graphics card, not the motherboard port.', 'Check the case has intake and exhaust airflow and is not sealed inside a cabinet.'],
      difficulty: 'Medium', time: '30–60 minutes',
      warning: 'Unplug the PC before cleaning inside. Do not open the power supply unit.',
      escalate: 'We tune gaming PCs remotely and advise upgrades that actually raise FPS for your budget.' },
    { id: 'windows-update-stuck', title: 'Windows update stuck', cat: 'Computers',
      keywords: ['windows update stuck', 'update not installing', 'stuck updating', 'windows updating forever', 'update error windows'],
      causes: ['Slow internet or large cumulative update', 'Low disk space', 'Corrupted update cache', 'Power cut interrupted the update'],
      steps: ['Give it time first: big updates on slow connections can take an hour. Keep the laptop plugged in.', 'Check free disk space — free up at least 20GB if possible.', 'Restart once normally and check Windows Update again; many updates need two passes.', 'Run the built-in troubleshooter: Settings > System > Troubleshoot > Other troubleshooters > Windows Update.', 'Note any error code shown (for example 0x80070057) — it points to the exact fix.', 'Do not force power-off repeatedly during “Working on updates” unless it has been stuck for several hours with no disk activity.', 'Back up files before major feature updates, especially where power is unstable; use a UPS/inverter if available.'],
      difficulty: 'Easy', time: '30–90 minutes',
      warning: 'Keep the device on mains/inverter power during updates. A power cut mid-update can corrupt Windows.',
      escalate: 'Stuck updates and boot repair can usually be handled in a remote Standard session.' },
    { id: 'software-install', title: 'Software won’t install', cat: 'Computers',
      keywords: ['software wont install', "won't install", 'installation failed', 'setup error', 'app not installing', 'installer problem'],
      causes: ['No admin permission or antivirus blocking', 'Corrupted/incomplete installer download', 'Missing dependencies (.NET, Visual C++, Java)', 'Wrong version for your Windows (32-bit vs 64-bit) or low disk space'],
      steps: ['Download the installer again from the official website only — avoid “free download” mirror sites.', 'Right-click the installer and choose Run as administrator, and approve the prompt only if you trust the source.', 'Read the exact error message and note any code; search that code with the software name.', 'Check free disk space and that your Windows version is supported.', 'Temporarily pause third-party antivirus only if it is clearly blocking a trusted installer, then turn it back on.', 'Install required dependencies from Microsoft’s official pages if the error names them.', 'Restart and try once more before changing deeper settings.'],
      difficulty: 'Easy', time: '15–30 minutes',
      warning: 'Never disable security permanently or install cracked software — it is a leading source of malware and data theft.',
      escalate: 'We install and configure business software remotely, properly licensed and updated.' },
    { id: 'forgot-wifi-password', title: 'Forgotten your own Wi-Fi password', cat: 'Internet & Wi-Fi',
      keywords: ['forgot wifi password', 'wifi password forgotten', 'find wifi password', 'show wifi password', 'lost wifi password', 'retrieve wifi key'],
      causes: ['Password changed and not written down', 'New phone/laptop needs the key', 'Router replaced or reset by ISP'],
      steps: ['Check a device that is already connected: on Windows, Wi-Fi settings for your network can show the saved password after you confirm with your PC sign-in; on many Android phones, the saved network QR code screen shows it.', 'Check the router label: if the password was never changed, the default Wi-Fi key is printed there.', 'Sign in to your own router admin page from a connected device and view/change the Wi-Fi password in wireless settings.', 'If nothing is connected and the label password does not work, the router may need a reset — only do this if you can set up ISP details again, or call us first.', 'Write the new password in a safe place and reconnect your devices.', 'Use a strong password (12+ characters) and WPA2/WPA3 security; avoid names, phone numbers and birthdays.'],
      difficulty: 'Easy', time: '5–15 minutes',
      warning: 'Only do this for networks you own or are authorised to manage. Never share your Wi-Fi password publicly.',
      escalate: 'Locked out of your own router? We can recover access and secure it properly.' },
    { id: 'backup-files', title: 'How to back up your files safely', cat: 'Security',
      keywords: ['backup files', 'how to backup', 'back up laptop', 'save files safely', 'data backup', 'protect files'],
      causes: ['No backup at all — one failure loses everything', 'Backup drive kept beside the computer (theft/fire risk)', 'Sync mistaken for backup (deletions sync too)'],
      steps: ['Decide what matters: documents, photos, business records, CCTV exports. Back those up first.', 'Use the 3-2-1 idea in simple form: copies on the computer, on an external drive, and one away from the building (cloud or another location).', 'Plug in an external drive and turn on Windows File History or your Mac Time Machine; let the first backup finish fully.', 'Add cloud backup for the most important folders if your internet allows; check it completed, do not assume.', 'Test restore one file to prove the backup works.', 'Label the drive, store it safely, and set a weekly reminder to connect and update it.', 'For businesses, agree who owns backups and how long CCTV/records are kept.'],
      difficulty: 'Easy', time: '30–60 minutes first time',
      warning: 'A backup you have never tested is a hope, not a backup. Never pay ransom demands without expert advice.',
      escalate: 'We set up home and office backup systems remotely, including NAS and cloud options.' },
    { id: 'scam-phishing', title: 'Scam / phishing message', cat: 'Security',
      keywords: ['scam message', 'phishing', 'suspicious link', 'fake bank message', 'otp scam', 'fraud message', 'someone asking otp', 'fake alert'],
      causes: ['Fake bank/ISP/delivery messages asking for codes or payment', 'Lookalike websites harvesting passwords', 'Impersonation on WhatsApp/social media'],
      steps: ['Stop. Do not click the link, do not reply, and do not share OTPs, PINs or passwords — legitimate banks and Cyber_Techx never ask for them.', 'Verify through official channels only: the number on your bank card, the official app, or typing the website yourself.', 'Check the sender address/number carefully — scams use lookalike names and urgent threats (“account blocked in 2 hours”).', 'If you clicked and entered details, change that password immediately from a clean device, enable two-factor authentication, and call your bank.', 'Report/block the sender in WhatsApp/SMS/email, then delete the message.', 'Warn family/staff — scammers often message contacts next.', 'When in doubt, screenshot it (without clicking) and ask us before acting.'],
      difficulty: 'Easy', time: '5–10 minutes',
      warning: 'Urgency is the scammer’s tool. Real organisations give you time to verify.',
      escalate: 'Clicked something suspicious? Book a security check quickly — speed matters.' },
    { id: 'office-network-down', title: 'Server / office network unreachable', cat: 'MikroTik & Networks',
      keywords: ['server unreachable', 'office network down', 'cannot access server', 'shared folder not opening', 'network drive problem', 'server offline office'],
      causes: ['Server off, asleep, or crashed after power issues', 'Switch/router failure or unplugged uplink', 'IP address changed on the server', 'Firewall or permissions change blocking access'],
      steps: ['Confirm scope: is it one PC, one department, or the whole office? That tells you where to look.', 'Check the server physically: power, lights, screen messages, and whether it responds to keyboard/mouse.', 'Check switch/router lights and the uplink cable between them; reseat gently.', 'From a PC, ping the server IP if you know it. Reply = network fine, service/permissions issue. No reply = network/power issue.', 'If the server IP changed, shared folders mapped to the old address will fail — reserve a fixed IP for servers.', 'Check the server clock; wrong time breaks logins and some services.', 'Note recent changes (new ISP, router swap, power surge) and call us with that history.'],
      difficulty: 'Medium', time: '20–40 minutes',
      warning: 'Do not keep power-cycling a server that is repairing disks or updating; note on-screen messages first.',
      escalate: 'Office network and server faults are covered by our MikroTik/Server/Network session.' },
    { id: 'overheating-battery', title: 'Laptop/phone overheating or battery draining fast', cat: 'Computers',
      keywords: ['overheating', 'battery draining', 'laptop hot', 'phone hot', 'battery fast drain', 'fan loud laptop', 'device heating'],
      causes: ['Dust-blocked vents or failing fan', 'Heavy apps, updates or malware running constantly', 'Ageing battery or faulty charger', 'Using the device on beds/cushions blocking airflow'],
      steps: ['Use laptops on a hard flat surface; never block vents. Remove thick phone cases while charging if it gets hot.', 'Check Task Manager / battery settings for apps using unusual CPU or battery, and update or remove offenders.', 'Install system updates and restart; stuck updates cause heat and drain.', 'Clean vents gently with the device off; for laptops, professional internal cleaning may be due.', 'Use the correct charger wattage from a reputable source; cheap chargers damage batteries.', 'Check battery health in settings; a swollen battery is dangerous — stop using it and get it replaced.', 'Reduce screen brightness and background sync if you need longer runtime today.'],
      difficulty: 'Easy', time: '15–30 minutes',
      warning: 'Swollen, hissing or very hot batteries: stop charging, move away from flammable items, and seek professional help.',
      escalate: 'We can check what is draining your device remotely and advise on battery/fan replacement.' },
  ];

  const STOP = new Set(['how', 'can', 'i', 'my', 'the', 'a', 'an', 'to', 'is', 'it', 'me', 'please', 'what', 'why', 'do', 'does', 'when', 'and', 'or', 'of', 'on', 'in', 'for', 'with', 'fix', 'help', 'problem', 'issue', 'not', 'no', 'dey', 'abeg']);
  const norm = (s) => String(s || '').toLowerCase().replace(/wi-fi/g, 'wifi').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const tokens = (s) => norm(s).split(' ').filter((w) => w.length > 2 && !STOP.has(w));

  function scoreTopic(topic, q, qTokens) {
    let score = 0;
    const nq = ' ' + norm(q) + ' ';
    for (const kw of topic.keywords) {
      const nk = norm(kw);
      if (nq.includes(' ' + nk + ' ') || nq.includes(nk)) score += 10 + nk.split(' ').length * 4;
      else {
        const kwTokens = tokens(kw);
        const hit = kwTokens.filter((w) => qTokens.includes(w)).length;
        if (hit) score += hit * 3;
      }
    }
    for (const w of tokens(topic.title)) if (qTokens.includes(w)) score += 4;
    for (const w of tokens(topic.cat)) if (qTokens.includes(w)) score += 1;
    return score;
  }

  function match(query) {
    const qTokens = tokens(query);
    if (!qTokens.length) return { best: null, related: [] };
    const ranked = KB.map((t) => ({ topic: t, score: scoreTopic(t, query, qTokens) }))
      .filter((r) => r.score >= 8)
      .sort((a, b) => b.score - a.score);
    if (!ranked.length) return { best: null, related: [] };
    return { best: ranked[0].topic, related: ranked.slice(1, 4).map((r) => r.topic) };
  }

  globalThis.CyberTechxAssistant = { KB, match };
  if (typeof document === 'undefined') return;

  const root = document.querySelector('[data-tech-assistant]');
  if (!root) return;
  const form = root.querySelector('[data-ta-form]');
  const input = root.querySelector('[data-ta-input]');
  const chipsWrap = root.querySelector('[data-ta-chips]');
  const out = root.querySelector('[data-ta-answer]');
  let cfg = {};
  try { cfg = JSON.parse(document.getElementById('site-config').textContent) || {}; } catch { cfg = {}; }
  const waNumber = (cfg.contact && cfg.contact.whatsapp) || '2347025304467';
  const waUrl = (text) => `https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const list = (tag, cls, items) => { const n = el(tag, cls); items.forEach((i) => n.appendChild(el('li', null, i))); return n; };

  const SUGGESTIONS = ['How can I fix slow internet?', 'My CCTV camera is offline', 'MikroTik hotspot login not working', 'My laptop is very slow', 'Printer says offline', 'I forgot my Wi-Fi password'];
  SUGGESTIONS.forEach((s) => {
    const b = el('button', 'chip-btn', s); b.type = 'button';
    b.addEventListener('click', () => { input.value = s; ask(s); });
    chipsWrap.appendChild(b);
  });

  function escalation(topic, query) {
    const wrap = el('div', 'ta-escalate');
    wrap.appendChild(el('h3', null, 'Still stuck?'));
    wrap.appendChild(el('p', null, topic ? topic.escalate : 'Tell us what is happening and we will point you in the right direction.'));
    const row = el('div', 'btn-row');
    const book = el('a', 'btn btn-primary', 'Book Remote Support from ₦5,000');
    book.href = '/remote-support/' + (topic ? `?issue=${encodeURIComponent(topic.title)}` : '') + '#ticket';
    const wa = el('a', 'btn btn-wa', 'Ask on WhatsApp');
    wa.href = waUrl(`Hello Cyber_Techx Engineering, I need help with: ${(query || (topic && topic.title) || 'a tech problem').slice(0, 160)}`);
    wa.target = '_blank'; wa.rel = 'noopener noreferrer';
    row.append(book, wa);
    wrap.appendChild(row);
    return wrap;
  }

  function renderAnswer(topic, related, query) {
    out.replaceChildren();
    const card = el('article', 'card ta-answer');
    card.appendChild(el('p', 'eyebrow', topic.cat));
    card.appendChild(el('h2', null, topic.title));
    const meta = el('p', 'ta-meta');
    meta.append(el('span', 'badge', `Difficulty: ${topic.difficulty}`), el('span', 'badge', `Time: ${topic.time}`));
    card.appendChild(meta);
    card.appendChild(el('h3', null, 'Likely causes'));
    card.appendChild(list('ul', 'ticks ta-causes', topic.causes));
    card.appendChild(el('h3', null, 'Step-by-step fix'));
    card.appendChild(list('ol', 'mini-steps ta-steps', topic.steps));
    if (topic.warning) {
      const warn = el('div', 'notice card ta-warning');
      const inner = el('div');
      inner.append(el('h3', null, 'Safety first'), el('p', null, topic.warning));
      warn.appendChild(inner);
      card.appendChild(warn);
    }
    const fb = el('div', 'ta-feedback');
    fb.appendChild(el('span', null, 'Did this fix it?'));
    const yes = el('button', 'chip-btn', 'Yes, fixed'); yes.type = 'button';
    const no = el('button', 'chip-btn', 'Not yet'); no.type = 'button';
    const fbMsg = el('p', 'muted'); fbMsg.hidden = true;
    yes.addEventListener('click', () => { fbMsg.hidden = false; fbMsg.textContent = 'Great — glad that worked. If it comes back, book a Remote Support session and we will dig deeper.'; });
    no.addEventListener('click', () => { fbMsg.hidden = false; fbMsg.textContent = 'No problem — that is exactly what Remote Support is for. Book below and we will fix it with you watching.'; card.querySelector('.ta-escalate').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    fb.append(yes, no);
    card.append(fb, fbMsg);
    card.appendChild(escalation(topic, query));
    out.appendChild(card);
    if (related.length) {
      const rel = el('div', 'ta-related');
      rel.appendChild(el('h3', null, 'Related guides'));
      const row = el('div', 'ta-chips');
      related.forEach((t) => {
        const b = el('button', 'chip-btn', t.title); b.type = 'button';
        b.addEventListener('click', () => { input.value = t.title; ask(t.title); });
        row.appendChild(b);
      });
      rel.appendChild(row);
      out.appendChild(rel);
    }
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderNoMatch(query) {
    out.replaceChildren();
    const card = el('article', 'card ta-answer');
    card.appendChild(el('h2', null, 'I don’t have a guide for that yet'));
    const p = el('p');
    p.append(document.createTextNode('Try rephrasing with the device and symptom — for example “Wi-Fi slow in bedroom”, “CCTV offline”, or “laptop blue screen”. You asked: '));
    const strong = el('strong', null, query.slice(0, 160));
    p.appendChild(strong);
    card.appendChild(p);
    card.appendChild(el('h3', null, 'Popular guides'));
    const row = el('div', 'ta-chips');
    ['slow-internet', 'cctv-offline', 'slow-pc', 'mikrotik-hotspot', 'printer-offline', 'scam-phishing']
      .map((id) => KB.find((t) => t.id === id)).filter(Boolean)
      .forEach((t) => {
        const b = el('button', 'chip-btn', t.title); b.type = 'button';
        b.addEventListener('click', () => { input.value = t.title; ask(t.title); });
        row.appendChild(b);
      });
    card.appendChild(row);
    card.appendChild(escalation(null, query));
    out.appendChild(card);
    out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- AI mode: real conversation through /api/assistant, built-in guides as fallback ---------- */
  const convo = [];            // {role, content}, kept in memory only for this page view
  let aiOff = false;           // set when the server says the AI is not switched on
  let busy = false;
  const submitBtn = form.querySelector('button[type="submit"]');

  // Turn the model's plain text (numbered lists, "-" bullets, **bold**) into safe DOM nodes. Never uses innerHTML.
  function inline(parent, text) {
    text.split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
      if (/^\*\*[^*]+\*\*$/.test(part)) parent.appendChild(el('strong', null, part.slice(2, -2)));
      else if (part) parent.appendChild(document.createTextNode(part));
    });
  }
  function format(text) {
    const frag = document.createDocumentFragment();
    let listEl = null, listType = null;
    const flush = () => { listEl = null; listType = null; };
    String(text).replace(/\r/g, '').split('\n').forEach((line) => {
      const t = line.trim();
      if (!t) { flush(); return; }
      const ol = t.match(/^\d+[.)]\s+(.*)$/), ul = t.match(/^[-*•]\s+(.*)$/);
      if (ol || ul) {
        const type = ol ? 'ol' : 'ul';
        if (!listEl || listType !== type) { listEl = el(type, type === 'ol' ? 'mini-steps ta-steps' : 'ticks'); listType = type; frag.appendChild(listEl); }
        const li = el('li'); inline(li, (ol || ul)[1]); listEl.appendChild(li);
      } else { flush(); const p = el('p'); inline(p, t.replace(/^#+\s*/, '')); frag.appendChild(p); }
    });
    return frag;
  }

  function threadEl() {
    let th = out.querySelector('.ta-thread');
    if (!th) { out.replaceChildren(); th = el('div', 'ta-thread'); out.appendChild(th); }
    return th;
  }
  function bubble(role, content) {
    const b = el('div', role === 'user' ? 'ta-msg ta-msg-user' : 'ta-msg ta-msg-ai card');
    if (role === 'user') b.textContent = content;
    else {
      b.appendChild(el('p', 'ta-ai-label', 'AI Tech Assistant · AI-generated, may contain mistakes'));
      if (typeof content === 'string') b.appendChild(format(content)); else b.appendChild(content);
    }
    return b;
  }
  function endOfThread() {
    const th = threadEl();
    th.querySelectorAll('.ta-escalate, .ta-newq').forEach((n) => n.remove());
    th.appendChild(escalation(null, (convo.filter((m) => m.role === 'user').pop() || {}).content));
    const nq = el('p', 'ta-newq');
    const btn = el('button', 'chip-btn', 'Start a new question'); btn.type = 'button';
    btn.addEventListener('click', () => { convo.length = 0; out.replaceChildren(); input.value = ''; input.focus(); });
    nq.appendChild(btn); th.appendChild(nq);
  }

  async function askAI(q) {
    const th = threadEl();
    th.appendChild(bubble('user', q));
    const wait = el('div', 'ta-msg ta-msg-ai card ta-thinking', 'Thinking…'); wait.setAttribute('role', 'status');
    th.appendChild(wait);
    wait.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    convo.push({ role: 'user', content: q });
    busy = true; if (submitBtn) submitBtn.disabled = true;
    try {
      const r = await fetch('/api/assistant', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: convo.slice(-10) }) });
      let data = null; try { data = await r.json(); } catch { data = null; }
      if (!r.ok || !data || !data.ok) { const e = new Error('ai'); e.code = data && data.code; throw e; }
      convo.push({ role: 'assistant', content: data.reply });
      wait.replaceWith(bubble('assistant', data.reply));
      endOfThread();
      return true;
    } catch (e) {
      convo.pop();
      wait.remove();
      if (e && e.code === 'not_configured') aiOff = true;
      return false;
    } finally { busy = false; if (submitBtn) submitBtn.disabled = false; }
  }

  function askGuides(q, note) {
    const { best, related } = match(q);
    if (best) renderAnswer(best, related, q); else renderNoMatch(q);
    if (note) { const n = el('p', 'muted ta-fallback-note', note); out.insertBefore(n, out.firstChild); }
  }

  async function ask(query) {
    const q = String(query || '').trim().slice(0, 500);
    if (!q) { input.focus(); return; }
    if (busy) return;
    try {
      const url = new URL(location.href);
      url.searchParams.set('q', q.slice(0, 160));
      history.replaceState(null, '', url);
    } catch { /* non-fatal */ }
    if (!aiOff) {
      const ok = await askAI(q);
      if (ok) { input.value = ''; return; }
    }
    convo.length = 0;
    askGuides(q, aiOff ? '' : 'The AI assistant is busy right now, so here is the closest built-in guide.');
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });

  const initial = new URLSearchParams(location.search).get('q');
  if (initial) { input.value = initial.slice(0, 500); ask(initial); }
})();
