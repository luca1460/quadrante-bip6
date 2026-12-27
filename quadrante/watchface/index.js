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
        hour_zero: 1, hour_startX: 198, hour_startY: 48, hour_array: seq(hours, 0, 9),
        hour_space: 0, hour_align: hmUI.align.LEFT,
        minute_zero: 1, minute_startX: 198, minute_startY: 156, minute_array: seq(minutes, 0, 9),
        minute_space: 0, minute_align: hmUI.align.LEFT, minute_follow: 0,
        show_level: level
      })
    }

    const date = (suffix, level) => {
      const week = seq('week' + suffix, 1, 7) // da lunedi' a domenica
      const day = seq('day' + suffix, 0, 9)
      const month = seq('month' + suffix, 1, 12)
      add(W.IMG_WEEK, { x: 34, y: 278, week_en: week, week_tc: week, week_sc: week, show_level: level })
      add(W.IMG_DATE, {
        day_startX: 180, day_startY: 278, day_zero: 1, day_space: 0, day_align: hmUI.align.LEFT,
        day_en_array: day, day_sc_array: day, day_tc_array: day, day_is_character: false,
        show_level: level
      })
      add(W.IMG_DATE, {
        month_startX: 216, month_startY: 278, month_is_character: true,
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
    add(W.IMG_LEVEL, { x: 78, y: 62, image_array: seq('zone', 1, 6), image_length: 6, type: T.HEART, show_level: NORMAL })
    number('red', T.HEART, 44, 92, 140, 24, L, {
      unit_en: 'red/bpm.png', unit_sc: 'red/bpm.png', unit_tc: 'red/bpm.png', invalid_image: 'red/none.png'
    })
    number('grn', T.DISTANCE, 34, 166, 155, 24, L, {
      dot_image: 'grn/dot.png', invalid_image: 'grn/none.png',
      unit_en: 'grn/km.png', unit_sc: 'grn/km.png', unit_tc: 'grn/km.png',
      imperial_unit_en: 'grn/mi.png', imperial_unit_sc: 'grn/mi.png', imperial_unit_tc: 'grn/mi.png'
    })
    number('blu', T.STEP, 34, 235, 155, 24, L, { invalid_image: 'blu/none.png' })
    number('bat', T.BATTERY, 178, 315, 66, 18, L, {
      unit_en: 'bat/pct.png', unit_sc: 'bat/pct.png', unit_tc: 'bat/pct.png'
    })
    const col = { invalid_image: 'col/none.png' }
    number('col', T.STAND, 40, 374, 76, 22, C, col)
    number('col', T.CAL, 118, 374, 76, 22, C, col)
    number('col', T.SLEEP, 196, 374, 76, 22, C, { invalid_image: 'col/none.png', dot_image: 'col/colon.png' })
    number('col', T.PAI_WEEKLY, 274, 374, 76, 22, C, col)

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
    open('heart', 34, 46, 150, 78, 'heart_app_Screen')
    open('dist', 34, 134, 150, 60, 'activityAppScreen')
    open('step', 34, 200, 150, 66, 'activityAppScreen')
    open('date', 34, 272, 322, 32, 'ScheduleCalScreen') // calendario

    // --- Tocchi: schermata scelta dall'orologio in base al dato ---
    const jump = (name, x, y, w, h, type) => {
      add(W.IMG_CLICK, { x, y, w, h, src: 'tap/' + name + '.png', type, show_level: NORMAL })
    }
    jump('batt', 135, 306, 120, 36, T.BATTERY)
    jump('stand', 40, 344, 77, 64, T.STAND)
    jump('cal', 118, 344, 77, 64, T.CAL)
    jump('sleep', 196, 344, 77, 64, T.SLEEP)
    jump('pai', 274, 344, 77, 64, T.PAI_WEEKLY)

    // --- Schermo sempre acceso: solo ora e data, attenuate ---
    time('aod', 'aod', AOD)
    date('_aod', AOD)
  },

  onDestroy() {}
})
