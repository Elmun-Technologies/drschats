-- QR cards handed to doctors. Each card has a printed number and its own link (/d/<code>); who holds it is
-- written in /admin/doctors when the card is handed over. An order carries the code in attribution.doctor.
-- Expand-only: a new table and an index.
create table if not exists doctor_qrs (
  number integer primary key,
  code text not null unique,
  name text,
  place text,
  phone text,
  assigned_at timestamptz,
  assigned_by text,
  scans integer not null default 0,
  last_scan_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists orders_doctor_idx on orders ((attribution->>'doctor')) where attribution->>'doctor' is not null;

-- The first print run, cards 1 to 50.
insert into doctor_qrs (number, code) values
  (1, 'exsp93k'), (2, 'f3nvwhf'), (3, 'a8hqetq'), (4, '6n7w5sa'), (5, '9tejh3a'),
  (6, 'nawy273'), (7, 'yyh562y'), (8, 'n9879yy'), (9, 'pq2b44p'), (10, 'c9y7hub'),
  (11, 'vt2r4t7'), (12, 'kn3u4jh'), (13, 'er2mr5h'), (14, 'cmmnb2r'), (15, '7ztaqb3'),
  (16, 'z5vrgn8'), (17, '3cbtxad'), (18, 'y3hgm57'), (19, '4agcwhd'), (20, '9hmmp53'),
  (21, 'fszdnp4'), (22, '9n8ctsw'), (23, '3nvka5v'), (24, 'ggj2vq3'), (25, 'ayskh7q'),
  (26, 'rswke8p'), (27, 'bb2yh6t'), (28, 'm23hgmr'), (29, 'apvwg35'), (30, 'c6v9a9w'),
  (31, 't2msmtz'), (32, 'qq8gyhp'), (33, 'gvv29vv'), (34, 'kxj3c4u'), (35, '7nwqm9j'),
  (36, 'w664wbf'), (37, 'demf38t'), (38, 'ub2x2sf'), (39, '6u6wqhe'), (40, 'kf3w7eh'),
  (41, '4nw8fk3'), (42, 'vyw79sj'), (43, '4erzej8'), (44, 'nsen5b3'), (45, 'vqc2ysy'),
  (46, '8uh3prx'), (47, '57m2765'), (48, '89uds5r'), (49, 'p2c2exa'), (50, 'mhdb9n3')
on conflict do nothing;
