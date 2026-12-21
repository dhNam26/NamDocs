export default {
  icon: `<i class="fa-solid fa-maximize fa-lg"></i>`,
  name: {
    en: "Get window size",
    vi: "Lấy kích thước trang web",
  },
  description: {
    en: "Alerts the width and height in pixels of the inner window.",
    vi: "đơn vị pixels",
  },

  contentScript: {
    onClick: function () {
      return "Cửa sổ "+innerWidth+" × "+innerHeight+" px · Màn hình "+screen.width+" × "+screen.height+" px";
    },
  },
};
