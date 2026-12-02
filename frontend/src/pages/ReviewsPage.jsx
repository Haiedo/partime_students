import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import client, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { initials } from '../components/Layout';
import { dateText } from '../utils/format';

const ROLE_NAME = { STUDENT: 'Sinh viên', EMPLOYER: 'Nhà tuyển dụng', ADMIN: 'Quản trị viên' };

// Hiện số điểm dạng ★★★★☆
function Stars({ value }) {
  const full = Math.round(value);
  return (
    <span className="stars" aria-label={`${value} trên 5 điểm`}>
      {'★'.repeat(full)}<i>{'★'.repeat(5 - full)}</i>
    </span>
  );
}

// PB-13 – Xem các đánh giá một người nhận được (sinh viên hoặc nhà tuyển dụng).
// /users/:id/reviews: xem của người khác; /reviews/me: đánh giá về chính mình.
export default function ReviewsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const userId = id || user?.id;
  const isMe = String(userId) === String(user?.id);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;
    setData(null);
    setError('');
    client.get(`/api/users/${userId}/reviews`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [userId]);

  if (error) {
    return <div className="card muted-box"><b>{error}</b><p><Link to="/">Về trang chủ</Link></p></div>;
  }
  if (!data) return <div className="card muted-box">Đang tải đánh giá...</div>;

  // Số lượt theo từng mức điểm 5 → 1
  const byStar = [5, 4, 3, 2, 1].map((n) => [n, data.reviews.filter((r) => r.rating === n).length]);

  return (
    <div className="list-page">
      <div className="page-head">
        <div>
          <h1>{isMe ? 'Đánh giá về tôi' : `Đánh giá về ${data.fullName}`}</h1>
          <p className="lead">
            {data.role === 'EMPLOYER'
              ? 'Nhận xét của sinh viên sau khi hoàn thành công việc với nhà tuyển dụng này.'
              : 'Nhận xét của nhà tuyển dụng sau khi sinh viên hoàn thành công việc.'}
          </p>
        </div>
      </div>

      <section className="card review-summary">
        <div className="avatar review-av">{initials(data.fullName)}</div>
        <div className="review-who">
          <b>{data.fullName}</b>
          <span>{ROLE_NAME[data.role] || ''}</span>
        </div>
        <div className="review-score">
          <b>{data.count ? data.average.toFixed(1) : '–'}</b>
          <Stars value={data.average} />
          <span>{data.count} lượt đánh giá</span>
        </div>
        {data.count > 0 && (
          <div className="review-bars">
            {byStar.map(([n, c]) => (
              <div key={n} className="review-bar">
                <span>{n} ★</span>
                <i><u style={{ width: `${(c / data.count) * 100}%` }} /></i>
                <em>{c}</em>
              </div>
            ))}
          </div>
        )}
      </section>

      {data.count === 0 && (
        <div className="card muted-box">
          <b>Chưa có đánh giá nào</b>
          <p>Đánh giá xuất hiện sau khi công việc được đánh dấu Hoàn thành và bên còn lại gửi nhận xét.</p>
        </div>
      )}

      <div className="rows">
        {data.reviews.map((r) => (
          <article key={r.id} className="row-card review-item">
            <div className="avatar">{initials(r.reviewerName)}</div>
            <div className="row-main">
              <div className="review-head">
                <b>{r.reviewerName}</b>
                <small>{ROLE_NAME[r.reviewerRole] || ''}</small>
                <Stars value={r.rating} />
              </div>
              <div className="job-company">
                Công việc: <Link to={`/jobs/${r.jobId}`}>{r.jobTitle}</Link> · {dateText(r.createdAt)}
              </div>
              {r.comment ? <p className="letter">{r.comment}</p> : <p className="review-empty">Không có nhận xét</p>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
