<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';
import { getUsers, getVoteMeta } from '@/utils/api';
import type { UserObj } from '#shared/types/user';
import VoteMetadata from '@/components/create/VoteMetadata.vue';
import VoteSharing from '@/components/shared/VoteSharing.vue';
import VoteStarter from '@/components/create/VoteStarter.vue';
import VoteUsers from '@/components/create/VoteUsers.vue';
import { getWebSocketUrl } from '@/utils/websocket';
import { useNameMapping } from '@/composables/useNameMapping';
import { useVoteId } from '@/composables/useVoteId';
import { webSocketMessages } from '#shared/variables/websocket';

definePageMeta({
  middleware: ['auth-protected', 'creator-protected', 'block-after-start'],
});

const { isJoinEnabled } = useJoinEnabledState();

const { voteId } = useVoteId();

const { data: voteMetaResponse } = await getVoteMeta(voteId.value);
const { data: connectedUsers, refresh: refreshUsers } = await getUsers(voteId.value);

const voteMeta = ref(voteMetaResponse.value); // this is fucked up, but apparently anything deeply nested (like creator data) is not reactive -> creator is blank on the page without this

watchEffect(() => {
  isJoinEnabled.value = voteMeta.value?.isJoinEnabled ?? isJoinEnabled.value;
});

const userPublicIds = computed(() => {
  const connectedUsersPublicIds = connectedUsers.value?.map(({ userPublicId }) => userPublicId) ?? [];
  if (voteMeta?.value) connectedUsersPublicIds.push(voteMeta.value.createdBy.userPublicId);
  return connectedUsersPublicIds;
});
const { nameMapping } = useNameMapping(userPublicIds);

const mappedConnectedUsers = computed<UserObj[]>(
  () =>
    connectedUsers.value
      ?.map(({ userPublicId, isEntitled }) =>
        reactive({
          userName: nameMapping.value[userPublicId]?.userName ?? '',
          isNameChanged: nameMapping.value[userPublicId]?.isNameChanged ?? false,
          userPublicId,
          isEntitled,
        }),
      )
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? [],
);

watchEffect(() => {
  if (!voteMeta?.value) return;
  voteMeta.value.createdBy.userName = nameMapping.value[voteMeta.value.createdBy.userPublicId]?.userName ?? '';
  voteMeta.value.createdBy.isNameChanged =
    nameMapping.value[voteMeta.value.createdBy.userPublicId]?.isNameChanged ?? false;
});

const voteUrl = computed(() => `${globalThis?.location?.origin}/vote/${voteId.value}`);

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: () => refreshUsers(),
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.user) refreshUsers();
  },
});

function broadcastBlock() {
  send(webSocketMessages.block);
}

async function startVote() {
  send(webSocketMessages.start);
  await navigateTo(`/watch/${voteId.value}`, { replace: true });
}
</script>

<template>
  <main v-if="voteMeta">
    <VoteStarter
      v-bind="voteMeta"
      :connected-users="mappedConnectedUsers"
      @start="startVote"
    />

    <div class="main-content">
      <div class="col-left">
        <VoteMetadata v-bind="voteMeta" />

        <VoteUsers
          :connected-users="mappedConnectedUsers"
          :is-join-enabled="voteMeta.isJoinEnabled"
          @block="broadcastBlock"
        />
      </div>

      <VoteSharing
        :url="voteUrl"
        title="An Abstimmung teilnehmen"
        title-tag="h3"
      />
    </div>
  </main>
</template>

<style scoped>
.main-content {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;

  & > * {
    flex: 1;
    min-width: min(300px, 100%);
  }

  .col-left {
    display: flex;
    flex-direction: column;
  }
}
</style>
