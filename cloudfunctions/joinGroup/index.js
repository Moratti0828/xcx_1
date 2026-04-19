const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

function ok(data) {
  return { code: 0, data, message: 'ok' };
}

function fail(message) {
  return { code: -1, data: null, message };
}

exports.main = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const userId = wxContext.OPENID || event.openid || '';
    const { groupId } = event;

    if (!userId) return fail('未获取到用户身份');
    if (!groupId) return fail('缺少团ID');

    const groupRes = await db.collection('groups').doc(groupId).get();
    const group = groupRes.data;
    if (!group) return fail('拼团不存在');

    if (group.status !== 'ongoing') return fail('该团不可参与');

    if (Date.now() > Number(group.expireAt)) {
      await db.collection('groups').doc(groupId).update({ data: { status: 'failed' } });
      return fail('该团已超时');
    }

    const members = Array.isArray(group.memberOpenids) ? group.memberOpenids : [];
    if (members.includes(userId)) return fail('你已参与该拼团');

    const peopleJoined = Number(group.peopleJoined || 0) + 1;
    const peopleRequired = Number(group.peopleRequired || 2);
    const status = peopleJoined >= peopleRequired ? 'success' : 'ongoing';

    await db.collection('groups').doc(groupId).update({
      data: {
        peopleJoined,
        memberOpenids: [...members, userId],
        memberAvatars: db.command.push(`https://dummyimage.com/80x80/d9f7be/389e0d&text=${peopleJoined}`),
        status,
        updatedAt: Date.now()
      }
    });

    return ok({ groupId, peopleJoined, peopleRequired, status });
  } catch (err) {
    return fail(err.message || '参团失败');
  }
};
