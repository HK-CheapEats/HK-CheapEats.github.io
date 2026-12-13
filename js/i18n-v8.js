/* v8 interface text: live offers, photos, Earth view. */
(function () {
const V = {
en: { photoBranch:'Another branch', photoCredits:'Photo credits', offersT:'Live offers', offersS:n=>`${n} real offers with a source you can check. Expired ones disappear on their own.`, offersUpd:d=>`List last checked ${d}`, offerTag:'Offer', offerEnds:d=>`Ends ${d}`, offerOpen:'No end date given', offerSrc:'See source', offerPlaces:n=>`Show ${n} place${n===1?'':'s'}`,
  who_all:'Everyone', who_seniors:'Seniors 60+', who_students:'Students', who_members:'Members', photoReal:n=>`Photo of ${n}`, photoCredit:(b,l)=>`Photo: ${b} · ${l}`,
  earthT:'Earth view', earthGo:'Fly there and see the street', earthOpen:'Fly over Hong Kong', earthAll:'Hong Kong from above', earthAllS:'Tap a dot to fly down to it', earthSky:'From above', earthStreet:'Street View', earthAgain:'Fly again', earthClose:'Close',
  earthTip:'Keep zooming in to land in Street View', earthSvNote:'Drag to look around. Some pins are approximate, so the door may be a few steps away.', earthFail:'The 3D view couldn’t load. Check your connection and try again.' },
hant: { photoBranch:'另一間分店', photoCredits:'相片鳴謝', offersT:'最新優惠', offersS:n=>`${n} 個有出處嘅真實優惠，過期會自動消失。`, offersUpd:d=>`最後檢查：${d}`, offerTag:'有優惠', offerEnds:d=>`${d} 截止`, offerOpen:'未有列明截止日期', offerSrc:'睇出處', offerPlaces:n=>`睇 ${n} 間餐廳`,
  who_all:'所有人', who_seniors:'60 歲以上長者', who_students:'學生', who_members:'會員', photoReal:n=>`${n} 相片`, photoCredit:(b,l)=>`相片：${b} · ${l}`,
  earthT:'地球視角', earthGo:'飛去嗰度睇街景', earthOpen:'飛越香港', earthAll:'鳥瞰香港', earthAllS:'撳一點就飛落去', earthSky:'高空', earthStreet:'街景', earthAgain:'再飛一次', earthClose:'關閉',
  earthTip:'繼續放大就會落到街景', earthSvNote:'拖動畫面睇四周。部分位置只係大約，門口可能喺附近幾步。', earthFail:'未能載入 3D 地圖，請檢查網絡再試。' },
hans: { photoBranch:'另一家分店', photoCredits:'照片鸣谢', offersT:'最新优惠', offersS:n=>`${n} 个有出处的真实优惠，过期会自动消失。`, offersUpd:d=>`最后检查：${d}`, offerTag:'有优惠', offerEnds:d=>`${d} 截止`, offerOpen:'未列明截止日期', offerSrc:'查看出处', offerPlaces:n=>`查看 ${n} 家餐厅`,
  who_all:'所有人', who_seniors:'60 岁以上长者', who_students:'学生', who_members:'会员', photoReal:n=>`${n} 照片`, photoCredit:(b,l)=>`照片：${b} · ${l}`,
  earthT:'地球视角', earthGo:'飞到那里看街景', earthOpen:'飞越香港', earthAll:'鸟瞰香港', earthAllS:'点一个点就飞下去', earthSky:'高空', earthStreet:'街景', earthAgain:'再飞一次', earthClose:'关闭',
  earthTip:'继续放大就会落到街景', earthSvNote:'拖动画面查看四周。部分位置只是大约，门口可能在附近几步。', earthFail:'无法加载 3D 地图，请检查网络后重试。' }
};
for (const k of Object.keys(V)) Object.assign(window.HKCE_I18N[k], V[k]);
})();
