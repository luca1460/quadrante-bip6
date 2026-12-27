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
        hour_zero: 1, hour_startX: 184, hour_startY: 32, hour_array: seq(hours, 0, 9),
        hour_space: 0, hour_align: hmUI.align.LEFT,
        minute_zero: 1, minute_startX: 184, minute_startY: 152, minute_array: seq(minutes, 0, 9),
        minute_space: 0, minute_align: hmUI.align.LEFT, minute_follow: 0,
        show_level: level
      })
    }

    const date = (suffix, level) => {
      const week = seq('week' + suffix, 1, 7) // da lunedi' a domenica
      const day = seq('day' + suffix, 0, 9)
      const month = seq('month' + suffix, 1, 12)
      add(W.IMG_WEEK, { x: 15, y: 268, week_en: week, week_tc: week, week_sc: week, show_level: level })
      add(W.IMG_DATE, {
        day_startX: 184, day_startY: 268, day_zero: 1, day_space: 0, day_align: hmUI.align.LEFT,
        day_en_array: day, day_sc_array: day, day_tc_array: day, day_is_character: false,
        show_level: level
      })
      add(W.IMG_DATE, {
        month_startX: 222, month_startY: 268, month_is_character: true,
        month_en_array: month, month_sc_array: month, month_tc_array: month,
        show_level: level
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
    date('', NORMAL)

    const L = hmUI.align.LEFT
    const C = hmUI.align.CENTER_H
    add(W.IMG_LEVEL, { x: 58, y: 39, image_array: seq('zone', 1, 6), image_length: 6, type: T.HEART, show_level: NORMAL })
    number('red', T.HEART, 22, 70, 160, 28, L, {
      unit_en: 'red/bpm.png', unit_sc: 'red/bpm.png', unit_tc: 'red/bpm.png', invalid_image: 'red/none.png'
    })
    number('grn', T.DISTANCE, 20, 150, 164, 28, L, {
      dot_image: 'grn/dot.png', invalid_image: 'grn/none.png',
      unit_en: 'grn/km.png', unit_sc: 'grn/km.png', unit_tc: 'grn/km.png',
      imperial_unit_en: 'grn/mi.png', imperial_unit_sc: 'grn/mi.png', imperial_unit_tc: 'grn/mi.png'
    })
    number('blu', T.STEP, 20, 230, 164, 28, L, { invalid_image: 'blu/none.png' })
    number('bat', T.BATTERY, 174, 317, 76, 20, C, {
      unit_en: 'bat/pct.png', unit_sc: 'bat/pct.png', unit_tc: 'bat/pct.png'
    })
    const col = { invalid_image: 'col/none.png' }
    number('col', T.STAND, 20, 386, 84, 26, C, col)
    number('col', T.CAL, 108, 386, 84, 26, C, col)
    number('col', T.SLEEP, 193, 386, 96, 26, C, { invalid_image: 'col/none.png', dot_image: 'col/colon.png' })
    // Meteo: l'orologio sceglie l'icona tra le 29 condizioni ufficiali (0 = nuvoloso, 3 = sereno...)
    add(W.IMG_LEVEL, { x: 304, y: 349, image_array: seq('meteo', 0, 28), image_length: 29, type: T.WEATHER_CURRENT, show_level: NORMAL })
    number('col', T.WEATHER_CURRENT, 290, 386, 76, 26, C, {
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
    open('heart', 14, 34, 164, 74, 'heart_app_Screen')
    open('dist', 14, 118, 164, 66, 'activityAppScreen')
    open('step', 14, 196, 164, 68, 'activityAppScreen')
    open('date', 14, 266, 362, 38, 'ScheduleCalScreen') // calendario

    // --- Tocchi: schermata scelta dall'orologio in base al dato ---
    const jump = (name, x, y, w, h, type) => {
      add(W.IMG_CLICK, { x, y, w, h, src: 'tap/' + name + '.png', type, show_level: NORMAL })
    }
    jump('batt', 130, 306, 130, 42, T.BATTERY)
    jump('stand', 18, 352, 87, 66, T.STAND)
    jump('cal', 107, 352, 88, 66, T.CAL)
    jump('sleep', 197, 352, 88, 66, T.SLEEP)
    open('meteo', 287, 346, 87, 72, 'WeatherScreen')

    // --- Schermo sempre acceso: solo ora e data, attenuate ---
    time('aod_h', 'aod_m', AOD)
    date('_aod', AOD)
  },

  onDestroy() {}
})
