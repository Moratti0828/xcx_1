const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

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

    try {
      const txRes = await db.runTransaction(async transaction => {
        const groupRes = await transaction.collection('groups').doc(groupId).get();
        const group = groupRes.data;
        if (!group) {
          await transaction.rollback('拼团不存在');
        }

        if (group.status !== 'ongoing') {
          await transaction.rollback('该团不可参与');
        }

        if (Date.now() > Number(group.expireAt)) {
          await transaction.collection('groups').doc(groupId).update({ data: { status: 'failed' } });
          await transaction.rollback('该团已超时');
        }

        const members = Array.isArray(group.memberOpenids) ? group.memberOpenids : [];
        if (members.includes(userId)) {
          await transaction.rollback('你已参与该拼团');
        }

        const peopleJoined = Number(group.peopleJoined || 0) + 1;
        const peopleRequired = Number(group.peopleRequired || 2);
        const status = peopleJoined >= peopleRequired ? 'success' : 'ongoing';

        // We use _.inc(1) to avoid race conditions purely on JS calculation
        const updateRes = await transaction.collection('groups')
          .where({ _id: groupId, status: 'ongoing' })
          .update({
            data: {
              peopleJoined: _.inc(1),
              memberOpenids: _.push(userId),
              memberAvatars: _.push(`https://dummyimage.com/80x80/d9f7be/389e0d&text=${peopleJoined}`),
              status,
              updatedAt: Date.now()
            }
          });

        if (updateRes.updated === 0) {
           await transaction.rollback('由于并发修改，参团状态已被改变，请重试');
        }

        return { peopleJoined, peopleRequired, status };
      });

      return ok({ groupId, peopleJoined: txRes.peopleJoined, peopleRequired: txRes.peopleRequired, status: txRes.status });
    } catch (txErr) {
      return fail(typeof txErr === 'string' ? txErr : (txErr.message || '并发参团冲突，请重试或刷新页面'));
    }
  } catch (err) {
    return fail(err.message || '参团失败');
  }
};
