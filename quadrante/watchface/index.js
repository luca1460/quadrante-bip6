// Quadrante per Amazfit Bip 6 (390x450). Le posizioni coincidono con l'anteprima.
const seq = (dir, from, to) => {
  const list = []
  for (let i = from; i <= to; i++) list.push(dir + '/' + i + '.png')
  return list
}

WatchFace({
  onInit() {},

  build() {
    const W = hmUI.widget
    const T = hmUI.data_type
    const NORMAL = hmUI.show_level.ONLY_NORMAL
    const AOD = hmUI.show_level.ONAL_AOD || hmUI.show_level.ONLY_AOD

    // Un elemento non supportato dall'orologio non deve bloccare gli altri
    const add = (widget, options) => {
      try {
        return hmUI.createWidget(widget, options)
      } catch (e) {
        console.log('widget error: ' + e)
      }
    }

    const time = (hours, minutes, level) => {
      add(W.IMG_TIME, {
        hour_zero: 1, hour_startX: 161, hour_startY: 22, hour_array: seq(hours, 0, 9),
        hour_space: 0, hour_align: hmUI.align.LEFT,
        minute_zero: 1, minute_startX: 161, minute_startY: 153, minute_array: seq(minutes, 0, 9),
        minute_space: 0, minute_align: hmUI.align.LEFT, minute_follow: 0,
        show_level: level
      })
    }

    // Data centrata: si calcola la posizione in base alla lunghezza di giorno e mese
    const WEEK_W = [101, 103, 144, 117, 82, 115, 93]
    const DAY_W = [14, 19, 19, 20, 19, 19, 18, 19, 19, 31, 24, 28, 28, 30, 28, 29, 28, 28, 29, 36, 28, 33, 33, 34, 33, 34, 32, 33, 34, 36, 28]
    const MONTH_W = [103, 114, 80, 63, 56, 61, 53, 88, 137, 104, 130, 129]
    const centeredDate = () => {
      const clock = hmSensor.createSensor(hmSensor.id.TIME)
      const place = () => {
        const a = WEEK_W[clock.week - 1]
        const b = DAY_W[clock.day - 1]
        const x = Math.floor((390 - (a + 21 + b + 3 + MONTH_W[clock.month - 1])) / 2)
        return [
          { x: x, y: 283, src: 'week/' + clock.week + '.png' },
          { x: x + a + 8, y: 290, src: 'sep.png' },
          { x: x + a + 21, y: 283, src: 'day/' + clock.day + '.png' },
          { x: x + a + 24 + b, y: 283, src: 'month/' + clock.month + '.png' }
        ]
      }
      const parts = place().map((p) => hmUI.createWidget(W.IMG, { x: p.x, y: p.y, src: p.src, show_level: NORMAL }))
      const refresh = () => place().forEach((p, i) => parts[i].setProperty(hmUI.prop.MORE, p))
      clock.addEventListener(clock.event.DAYCHANGE, refresh)
      hmUI.createWidget(W.WIDGET_DELEGATE, { resume_call: refresh })
    }

    // Schermo sempre acceso: data gestita direttamente dall'orologio
    const aodDate = () => {
      const week = seq('week_aod', 1, 7) // da lunedi' a domenica
      const day = seq('day_aod', 0, 9)
      const month = seq('month_aod', 1, 12)
      add(W.IMG_WEEK, { x: 19, y: 283, week_en: week, week_tc: week, week_sc: week, show_level: AOD })
      add(W.IMG_DATE, {
        day_startX: 188, day_startY: 283, day_zero: 1, day_space: 0, day_align: hmUI.align.LEFT,
        day_en_array: day, day_sc_array: day, day_tc_array: day, day_is_character: false,
        show_level: AOD
      })
      add(W.IMG_DATE, {
        month_startX: 226, month_startY: 283, month_is_character: true,
        month_en_array: month, month_sc_array: month, month_tc_array: month,
        show_level: AOD
      })
    }

    const number = (dir, type, x, y, w, h, align, extra) => {
      add(W.TEXT_IMG, Object.assign({
        x, y, w, h, type,
        font_array: seq(dir, 0, 9),
        h_space: 0, align_h: align, padding: false,
        show_level: NORMAL
      }, extra || {}))
    }

    // --- Schermo normale ---
    add(W.IMG, { x: 0, y: 0, w: 390, h: 450, src: 'bg.png', show_level: NORMAL })
    time('h', 'm', NORMAL)
    try {
      centeredDate()
    } catch (e) {
      console.log('date error: ' + e)
    }

    const L = hmUI.align.LEFT
    const C = hmUI.align.CENTER_H
    add(W.IMG_LEVEL, { x: 58, y: 39, image_array: seq('zone', 1, 6), image_length: 6, type: T.HEART, show_level: NORMAL })
    number('red', T.HEART, 22, 71, 138, 28, L, {
      unit_en: 'red/bpm.png', unit_sc: 'red/bpm.png', unit_tc: 'red/bpm.png', invalid_image: 'red/none.png'
    })
    number('grn', T.DISTANCE, 20, 158, 140, 28, L, {
      dot_image: 'grn/dot.png', invalid_image: 'grn/none.png',
      unit_en: 'grn/km.png', unit_sc: 'grn/km.png', unit_tc: 'grn/km.png',
      imperial_unit_en: 'grn/mi.png', imperial_unit_sc: 'grn/mi.png', imperial_unit_tc: 'grn/mi.png'
    })
    number('blu', T.STEP, 20, 238, 140, 28, L, { invalid_image: 'blu/none.png' })
    // Barra: 20 scatti verso l'obiettivo passi
    add(W.IMG_LEVEL, { x: 20, y: 271, image_array: seq('passi', 1, 20), image_length: 20, type: T.STEP, show_level: NORMAL })
    // Batteria: 20 scatti da 5%, rossa fino al 20%, gialla fino al 40%, poi verde
    const pills = []
    for (let i = 1; i <= 20; i++) pills.push('pillola/' + (i <= 4 ? 'rosso' : i <= 8 ? 'giallo' : 'verde') + '.png')
    add(W.IMG_LEVEL, { x: 137, y: 319, image_array: pills, image_length: 20, type: T.BATTERY, show_level: NORMAL })
    number('bat', T.BATTERY, 174, 327, 76, 20, C, {
      unit_en: 'bat/pct.png', unit_sc: 'bat/pct.png', unit_tc: 'bat/pct.png'
    })
    const col = { invalid_image: 'col/none.png' }
    number('col', T.STAND, 20, 396, 84, 26, C, col)
    number('col', T.CAL, 108, 396, 84, 26, C, col)
    number('col', T.SLEEP, 193, 396, 96, 26, C, { invalid_image: 'col/none.png', dot_image: 'col/colon.png' })
    // Meteo: l'orologio sceglie l'icona tra le 29 condizioni ufficiali (0 = nuvoloso, 3 = sereno...)
    add(W.IMG_LEVEL, { x: 304, y: 359, image_array: seq('meteo', 0, 28), image_length: 29, type: T.WEATHER_CURRENT, show_level: NORMAL })
    number('col', T.WEATHER_CURRENT, 290, 396, 76, 26, C, {
      invalid_image: 'col/none.png', negative_image: 'col/minus.png',
      unit_en: 'col/deg.png', unit_sc: 'col/deg.png', unit_tc: 'col/deg.png',
      imperial_unit_en: 'col/deg.png', imperial_unit_sc: 'col/deg.png', imperial_unit_tc: 'col/deg.png'
    })

    // --- Tocchi: schermate di sistema aperte per nome ---
    const open = (name, x, y, w, h, screen) => {
      add(W.BUTTON, {
        x, y, w, h, text: '',
        normal_src: 'tap/' + name + '.png', press_src: 'tap/' + name + '.png',
        click_func: () => {
          try {
            hmApp.startApp({ appid: 1, url: screen, native: true })
          } catch (e) {
            console.log('startApp error: ' + e)
          }
        },
        show_level: NORMAL
      })
    }
    open('heart', 14, 34, 140, 74, 'heart_app_Screen')
    open('dist', 14, 124, 140, 66, 'activityAppScreen')
    open('step', 14, 204, 140, 76, 'activityAppScreen')
    open('date', 14, 284, 362, 32, 'ScheduleCalScreen') // calendario

    // --- Tocchi: schermata scelta dall'orologio in base al dato ---
    const jump = (name, x, y, w, h, type) => {
      add(W.IMG_CLICK, { x, y, w, h, src: 'tap/' + name + '.png', type, show_level: NORMAL })
    }
    if (T.ALARM_CLOCK !== undefined) jump('ora', 158, 22, 216, 258, T.ALARM_CLOCK) // sveglia
    else open('ora', 158, 22, 216, 258, 'AlarmInfoScreen')
    jump('batt', 130, 318, 130, 40, T.BATTERY)
    jump('stand', 18, 362, 87, 66, T.STAND)
    jump('cal', 107, 362, 88, 66, T.CAL)
    jump('sleep', 197, 362, 88, 66, T.SLEEP)
    open('meteo', 287, 358, 87, 70, 'WeatherScreen')

    // --- Schermo sempre acceso: solo ora e data, attenuate ---
    time('aod_h', 'aod_m', AOD)
    aodDate()
  },

  onDestroy() {}
})
